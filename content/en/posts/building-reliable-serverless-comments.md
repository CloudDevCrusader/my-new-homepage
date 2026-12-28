---
id: building-reliable-serverless-comments
title: Building Reliable Serverless Comments
description: Real-time comments on Vercel Serverless using Upstash Redis, Nitro SSE and Zod validation, degrading gracefully on static GitHub Pages builds.
date: 2026-12-27
tags:
  - serverless
  - redis
  - security
draft: false
images: []
order: 2
---

# Building Reliable Serverless Comments

How to add real-time comments to a static-first site without a database or persistent WebSocket connections. Upstash Redis provides the HTTP/REST store, Nitro Server-Sent Events push live updates, and Zod v4 validation guards every submission — with graceful read-only degradation when no server endpoints are available.
