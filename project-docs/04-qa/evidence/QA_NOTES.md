# QA Evidence Notes (Stage S4)

- Local server `http://127.0.0.1:8765/` was running during S2, S3, and S4.
- S2 (`index.html` at 360px and 1280px) passed all checks in Chrome.
- S3 and S4 browser automation failed to attach to Chrome due to:
  `ENOENT: no such file or directory, open '/home/alamin4410/.config/google-chrome/DevToolsActivePort'`.
- Therefore, all S4-specific multi-page checks are recorded honestly as `Not tested`.
