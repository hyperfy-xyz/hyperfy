# Agent Instructions

## Pull request review workflow

- After opening a pull request or pushing new commits to one, check whether the `Sourcery review` status check is present.
- If the check appears, wait for it to finish, read its review summary, and follow any instructions in its `<agent_instructions>` section.
- If no `Sourcery review` check appears within five minutes, continue with the available validation and review evidence.
- Address actionable review findings before considering the work complete. Re-run the relevant tests and checks after making changes, and verify the updated pull-request status.
- Do not treat an automated review approval as a substitute for required tests, human review, or explicit maintainer authorization.
- Do not merge pull requests unless the repository owner or an authorized maintainer explicitly asks you to do so.
