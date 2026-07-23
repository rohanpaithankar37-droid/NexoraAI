# Administrator Guide

This guide details configuration tasks and system management interfaces for NexoraAI system administrators.

---

## 🔐 1. Identity & Security Management
Administrators can audit active sessions and verify threat flags:
- Logged-in device lists and IP scopes are audited in the **Security Dashboard** under **Settings**.
- Trigger session revocations to instantly log out suspect logins or compromised access tokens.
- Review SOC2 / ISO compliance status maps directly under the **Compliance Audit** panel.

---

## 📈 2. Infrastructure Latency & Metrics
Monitor cluster health metrics in real-time under the **Reports** (Infrastructure Panel) page:
- Inspect CPU & Memory allocations.
- Audit API gateway loading latency averages.
- Stream running container log files for quick diagnostics.

---

## ⚙️ 3. Workflow Automation Rules
Define trigger rules under the **Tasks & Workflow** (Predictions) page:
- Configure action triggers (e.g. *When dataset uploaded ➔ preprocess dataset*).
- Integrate notification targets (Slack, Email).
