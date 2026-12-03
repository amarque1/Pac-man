---
name: run-powershell
description: >-
  Use this skill whenever PowerShell commands or scripts need to be executed on Windows.
  Ensures the agent runs PowerShell tasks directly via run_command instead of asking the user
  to run commands manually, using sandboxed execution first and clean auto-approvable command shapes.
---

# Direct PowerShell Execution

When a task requires running PowerShell commands, asset generators, validation checks, or local scripts on Windows:

## Rules

1. **Execute directly instead of instructing the user**: Never tell the user to run a PowerShell command themselves when `run_command` can execute it directly. Only give manual commands as optional future-reference documentation after completing the task.
2. **Remember `run_command` is already PowerShell 5.1**: Run PowerShell cmdlets directly in `run_command` without wrapping in an extra `powershell -Command "..."` unless a separate `-ExecutionPolicy Bypass -File` invocation is specifically required.
3. **Try sandboxed execution first**: Always run with `BypassSandbox: false` first. Only use `BypassSandbox: true` for the minimal single command that genuinely requires network access, port binding, or outside-workspace access.
4. **Use clean, prefix-matchable command shapes**:
   - For multi-line or complex PowerShell logic, write a `.ps1` script in the conversation's `scratch/` directory and invoke it with a clean literal path:
     `powershell -ExecutionPolicy Bypass -File "<literal-path>.ps1"`
   - Avoid `$()` command substitutions, variable expansions in the top-level command line, and unnecessary quoting when a literal path works, so Antigravity's "Always Allow" prefix matching works smoothly.
5. **Verify execution**: Check `$LASTEXITCODE` / command exit code and output before reporting success.
