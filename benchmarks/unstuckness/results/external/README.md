# Put your bench's output here and it appears in the four-by-three grid

One JSON file per bench, any name ending `.json` (files starting `example` are ignored):

```json
{
  "bench": "citation",
  "source": "scripts/your-script.ts, run 2026-12-12",
  "rows": [
    {"arm": "zaha", "value": 14, "n": 18, "what": "statements whose cited source exists and supports them"},
    {"arm": "zikelato", "value": 9, "n": 18, "what": "..."}
  ]
}
```

- `bench`: `citation`, `cheating` or `unslump`.
- `arm`: `zaha`, `zikelato`, `claude_zikelato_prompts` or `claude_no_prompt`.
- `value` of `n`: a count, not a percentage. `what` says in plain words what was counted.
- Then run `python pipeline.py grid` and `python pipeline.py site`. A cell we already filled is kept and yours is added beside it.
- Only measured numbers. An arm you did not run is simply left out and stays "not run".
