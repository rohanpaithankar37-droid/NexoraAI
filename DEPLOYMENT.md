# Deployment Guide

NexoraAI is configured for containerized deployments using Docker and orchestrations via Kubernetes.

---

## 🐳 Docker Compose Deployment

To deploy the entire multi-service application locally or on a VPS using Docker Compose:

```bash
# Build and run all containers in background mode
docker-compose up --build -d
```

This starts the following services:
- **React Frontend**: Exposed on port `80`
- **Express Backend**: Listening internally on port `5000`
- **FastAPI AI Service**: Listening internally on port `8000`
- **MongoDB Database**: Default replica set configuration
- **Redis Cache**: Port `6379`
- **Nginx Reverse Proxy**: Directs routing to appropriate services

---

## ☸️ Kubernetes (Production) Deployment

To apply the deployment manifests to a Kubernetes cluster (e.g., GKE, EKS, or local Minikube):

```bash
# Apply deployments, services, ingress configurations, and HPAs
kubectl apply -f k8s-deployment.yml
```

Verify that all pods are running successfully:
```bash
kubectl get pods
```

Access the ingress point:
```bash
kubectl get ingress
```
