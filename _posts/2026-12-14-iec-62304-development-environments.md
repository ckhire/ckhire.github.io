---
layout: post
title: "Keeping Development Environments in Check for IEC 62304, Without a Platform Team"
date: 2026-12-14
topic: "MLOps & DevOps"
summary: "A Git repo, a pipeline and one on-premise server: how I kept every development environment versioned, scanned and traceable while wearing five hats."
permalink: /blog/iec-62304-development-environments/
---

## Five hats, one rulebook

In medical device software, "it works on my machine" is not a defence. It is a finding.

I was the one person responsible for infrastructure, MLOps, GPU acceleration, software architecture, and making sure we actually followed IEC 62304. Any of those could fill a week. Together they left no room for a heavyweight platform.

IEC 62304 doesn't care which tools you use. It does care that everything which shapes your software is identified, controlled and reproducible. That includes compilers, libraries, CUDA versions and the containers your team develops and tests in. In the standard's words these are "supporting items", and changes to them need the same discipline as changes to the code.

So the question was simple: how do I keep every environment versioned, reviewed and scanned, without it becoming a second full-time job?

## One rule: every environment gets a folder

All environments live in a single repository, `docker_files`. The README explains how to contribute and how the pipeline builds the images. The only structural rule is this: **every new environment gets its own folder, named after the environment.**

```text
docker_files/
├── README.md
├── pipeline.yml
├── recon-cuda13/
│   ├── Dockerfile
│   └── template.json
├── segmentation-monai/
│   ├── Dockerfile
│   └── template.json
└── dicom-tools/
    ├── Dockerfile
    └── template.json
```

Each folder holds exactly two files:

- **`Dockerfile`** defines what is inside the environment.
- **`template.json`** defines what the environment is allowed to use when it runs.

The template is the interesting part. It turns resource quotas into reviewed, version-controlled configuration instead of something an admin remembers:

```json
{
  "name": "recon-cuda13",
  "ram": "64g",
  "cores": 16,
  "gpus": 2,
  "shm": "16g",
  "ports": [8888]
}
```

`shm` matters more than it looks. MPI jobs that scale across processes lean on shared memory, and Docker's 64 MB default will quietly ruin your day.

Because the quotas sit next to the Dockerfile, a reviewer sees in one pull request both what changed in the environment and what it is allowed to consume.

## The pipeline does the boring part

On our on-premise GPU server I installed a self-hosted pipeline agent: a GitHub Actions runner if your code lives on GitHub, or an Azure Pipelines agent if it lives in Azure DevOps. The `docker_files` pipeline is pinned to that agent, so every build happens on the machine where the environments actually run.

Here is the whole life of an environment change:

1. A developer adds or edits a folder and opens a pull request.
2. The change is reviewed: the Dockerfile diff and the quota diff, side by side.
3. On merge, the pipeline starts on the on-premise agent.
4. It builds the image and tags it with a new version.
5. The server keeps every version, so older environments stay available.
6. A vulnerability scan runs on the new image, and its HTML report is saved to a fixed reports folder on the server.

Nobody logs in to the server to "just install one thing". Every environment that exists got there through a reviewed pull request.

What that buys you, almost for free:

- **Identification**: every environment has a name, a folder and a version.
- **Change control**: every change is a pull request with a diff, a reviewer and a merge time.
- **History**: Git log plus image versions show what changed, when and why.
- **Security**: every image gets scanned without anyone remembering to do it.

## Making it hold up in an audit

A working pipeline is not the same as a compliant process. These five habits close the gap between the two.

**1. Pin everything.** `FROM ubuntu:22.04` is a moving target, and so is an unpinned `pip install`. Base images are pinned by digest and packages by version, so rebuilding an old Dockerfile gives the same image. The exact images used to build and verify each release are archived.

**2. Drift becomes a change request, never a silent update.** Developers will install "just one library". Before a container is torn down, a script compares what is installed against what the image defined and writes a drift report. That report opens a change request, and the fix goes through a pull request to the Dockerfile. Hand-modified containers never build or test a release.

**3. Link every release to its environment.** Build and test records name the image digest they ran in. That is the thread an auditor pulls: from released software, to the environment it was built in, to the reviewed change that created that environment.

**4. Scan reports need decisions, not just storage.** A folder full of HTML reports is a finding waiting to happen. Each finding is triaged: fixed, or accepted with a written reason and a risk assessment. Severity thresholds fail the pipeline. Packages that ship in the product go on the SOUP list with their versions.

**5. Write it down.** Auditors credit the process, not the tooling. A short SOP, referenced from the software development plan, says what is controlled, who approves changes, and how drift and vulnerabilities are handled. When one person holds most of the roles, the SOP also says so, and a regular independent review fills in for the second pair of eyes.

## Why this works for a small team

- **It's cheap.** One repo, one pipeline, one server you already own. No new platform, no new licences.
- **It's easy to maintain.** Adding an environment means adding a folder. Reviewing one means reading a diff.
- **The evidence makes itself.** Pull requests, image versions and scan reports pile up as you work, instead of being reconstructed the week before an audit.
- **It scales down.** It works with one admin who also writes the CUDA kernels, which is exactly when you need the process to carry some of the load.

IEC 62304 can sound like a lot of paperwork. In practice, most of it is just doing what good engineers already want to do (version it, review it, scan it) and then not losing the receipts.

## Coming next

The same server also runs a small self-service portal. Developers pick an environment, add their SSH key, and get their own container with quotas applied and their home directory mounted. Think of a tiny in-house RunPod, minus the invoice. That one gets its own post.
