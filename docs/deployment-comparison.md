# Deployment comparison: local laptop vs two cloud options

What we deploy: the PayLink app, PostgreSQL, RabbitMQ (and, for the demo only, the mock
billers). Prices are DigitalOcean and CloudAMQP list prices in USD, checked on 10 December
2026 (sources at the end). We compare with one provider so the numbers are like for like.

| | **Local: team laptop (what we use)** | **Option A: one virtual machine** | **Option B: managed containers + managed services** |
|---|---|---|---|
| **What runs where** | `docker compose` on a team laptop, deployed by the GitHub self-hosted runner | The same `docker compose` file on one Droplet (VM) with 2 vCPU / 4 GiB | App in App Platform (managed containers), Managed PostgreSQL, RabbitMQ from CloudAMQP |
| **Monthly cost** | $0 (hardware we already own) | **$24** VM + **$4.80** weekly backups (20% of the VM) ≈ **$29** | **Minimum:** $5 app (shared CPU) + $15 PostgreSQL (1 node) + $0 RabbitMQ (free plan) = **$20**<br>**Production-like:** $29 app (dedicated CPU, autoscaling) + $60 PostgreSQL (with standby) + $19 RabbitMQ = **$108** |
| **Scaling** | None. Limited to one laptop | Manual: resize the VM to a bigger plan (short downtime). Adding a second VM needs a load balancer and work on our side | Autoscaling of app containers (dedicated plans only). Database and broker grow by changing plan |
| **Availability** | Down when the laptop sleeps, loses power or network | One VM: if it fails, everything is down. Provider SLA covers the hardware, not our setup | Standby PostgreSQL node fails over automatically; app restarts on its own. Free RabbitMQ plan runs on a shared server with limits |
| **Who runs the database** | Us (a Docker volume on the laptop) | Us: updates, backups, disk space | The provider: backups, updates, failover |
| **Main risks** | No backups; money data lives on one student laptop; not reachable from the internet | We must patch the OS and secure the VM; a bad deploy or full disk stops everything | Higher cost; more services to configure; free RabbitMQ plan limits (1M messages/month, 20 connections, 10,000 queued messages) |
| **Effort to move from what we have** | Done | Low: copy `docker-compose.yml`, set secrets, point the runner at the VM | Medium: push images to a registry, configure 3 managed services, change connection strings |

## Recommendation
- **For the course and the demo:** local deployment. It is free and our pipeline already deploys
  it, runs the health check and rolls back.
- **For a small pilot with real users:** Option A. It costs about $29 a month and uses the same
  compose file, but we would have to add database backups and OS updates ourselves.
- **For real money in production:** Option B with the production-like plans (about $108 a
  month). PayLink holds customer money, so automatic database failover and provider-managed
  backups are worth the higher cost.

## Sources (checked 10 December 2026)
- DigitalOcean Droplet pricing: https://www.digitalocean.com/pricing/droplets
- DigitalOcean pricing overview (backups 20% weekly): https://www.digitalocean.com/pricing
- DigitalOcean App Platform pricing: https://docs.digitalocean.com/products/app-platform/details/pricing/
- DigitalOcean Managed PostgreSQL pricing: https://docs.digitalocean.com/products/databases/postgresql/details/pricing/
- CloudAMQP plans: https://www.cloudamqp.com/plans.html
