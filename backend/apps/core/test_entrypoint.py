"""Regression tests for Docker's backend entrypoint command contract."""

import os
import subprocess
import tempfile
import unittest
from pathlib import Path


BACKEND_ROOT = Path(__file__).resolve().parents[2]
ENTRYPOINT = BACKEND_ROOT / "entrypoint.sh"


class BackendEntrypointCommandTests(unittest.TestCase):
    def _run_entrypoint(self, *args, fail_validation=False):
        with tempfile.TemporaryDirectory(prefix="besat-entrypoint-test-") as temporary:
            temp_path = Path(temporary)
            python_stub = temp_path / "python"
            python_stub.write_text(
                "#!/bin/sh\n"
                'case "$*" in\n'
                '  *validate_payment_provider*)\n'
                '    if [ "${FAIL_VALIDATE:-0}" = "1" ]; then exit 19; fi\n'
                "    ;;\n"
                "esac\n"
                "exit 0\n",
                encoding="utf-8",
            )
            gunicorn_stub = temp_path / "gunicorn"
            gunicorn_stub.write_text(
                "#!/bin/sh\n"
                'printf "started" > "$GUNICORN_MARKER"\n'
                "exit 0\n",
                encoding="utf-8",
            )
            python_stub.chmod(0o755)
            gunicorn_stub.chmod(0o755)

            marker = temp_path / "gunicorn.marker"
            environment = os.environ.copy()
            environment.update(
                {
                    "PATH": f"{temporary}{os.pathsep}{environment.get('PATH', '')}",
                    "WAIT_FOR_DATABASE": "0",
                    "RUN_MIGRATIONS": "0",
                    "SEED_PUBLIC_DATA": "0",
                    "COLLECT_STATIC": "0",
                    "CMS_ADMIN_USERNAME": "",
                    "CMS_ADMIN_PASSWORD": "",
                    "GUNICORN_MARKER": str(marker),
                    "FAIL_VALIDATE": "1" if fail_validation else "0",
                }
            )
            result = subprocess.run(
                ["/bin/sh", str(ENTRYPOINT), *args],
                cwd=BACKEND_ROOT,
                env=environment,
                capture_output=True,
                text=True,
                check=False,
            )
            marker_value = marker.read_text(encoding="utf-8") if marker.exists() else None
            return result, marker_value

    def test_one_shot_compose_command_runs_and_propagates_its_exit_code(self):
        result, marker = self._run_entrypoint(
            "/bin/sh", "-c", "echo ONE_SHOT_TASK_RAN; exit 23"
        )

        self.assertEqual(result.returncode, 23, result.stderr)
        self.assertIn("ONE_SHOT_TASK_RAN", result.stdout)
        self.assertIsNone(marker, "one-shot task must not start Gunicorn")

    def test_normal_backend_start_runs_preflight_then_gunicorn(self):
        result, marker = self._run_entrypoint()

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(marker, "started", "normal backend process must start Gunicorn")

    def test_preflight_failure_stops_startup_instead_of_starting_gunicorn(self):
        result, marker = self._run_entrypoint(fail_validation=True)

        self.assertEqual(result.returncode, 19)
        self.assertIsNone(marker, "failed preflight must fail closed before Gunicorn")


if __name__ == "__main__":
    unittest.main()
