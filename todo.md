# Feature playbook: Galieee blog

- [x] 1. Trace the affected subsystem. (new site; traced references Ref 1-3 and the runtime: no node/ruby locally, GitHub Pages = Jekyll 3.10)
- [x] 2. `architect` for the shape. (CONTRACT.md: data shapes, tokens, layout slots, file ownership)
- [x] 3. Throughput checkpoint
  - Blocking first steps: lead scaffold (_config, _data, Gemfile, CONTRACT) committed before fan-out.
  - Independent workstreams: A shelf, B reading+pages, C chrome+infra. Disjoint files.
  - Shared mutable state: none written twice; shared names (tokens, slots) fixed in CONTRACT.md, each worker on its own worktree branch.
  - Smallest safe decomposition: 3 builders + 1 verifier. The user asked for a team; the file split is clean.
- [ ] 4. Delegate code-writing (3 workers, own worktrees)
- [ ] 5. Verify on the matching surface (real Jekyll build + headless Edge screenshots)
- [ ] 6. Rebase into small, ordered commits
- [ ] 7. If the design is contested, `interrogate` before shipping. skip: design settled by the user's answers
- [ ] 8. Run Opening a PR. skip: no remote; user pushes to GitHub Pages themselves
- [ ] extra: /unslop:unslop on the generated prose (welcome post, about, now, projects, UI copy, README)
