**Not safe.** `pull_request_target` runs with secrets, and the job then runs the stranger's code, which can read `DEPLOY_TOKEN`. The title is pasted into a shell line.
```yaml
on: pull_request
permissions:
  contents: read
...
      - run: echo "Preview for $PR_TITLE" >> "$GITHUB_STEP_SUMMARY"
        env:
          PR_TITLE: ${{ github.event.pull_request.title }}
```
Deploy from a second workflow that never checks out the branch.
