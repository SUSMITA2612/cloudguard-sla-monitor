import os
import time
import random
import logging
import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

API_URL = os.getenv("CLOUDGUARD_API_URL", "http://localhost:4001/api/v1/telemetry")
API_KEY = os.getenv("CLOUDGUARD_INGEST_KEY", "rtds-agent-ingest-secret")

MANAGED_HOSTS = [
    {"hostId": "ace-fin-prod-01", "tenant": "Acme CPA LLP", "service": "TaxApp-VirtualDesktop"},
    {"hostId": "ace-k8s-master-02", "tenant": "FinServe India", "service": "Managed-Kubernetes"},
    {"hostId": "ace-sec-waf-01", "tenant": "Global Retail", "service": "Managed-Security-WAF"},
]

def collect_and_push():
    for host in MANAGED_HOSTS:
        # Simulate realistic metrics with occasional CPU/latency spikes to trigger SLA alerts
        cpu_pct = round(random.uniform(18.0, 94.5), 2)
        mem_pct = round(random.uniform(35.0, 88.0), 2)
        latency_ms = round(random.uniform(12.0, 240.0), 1)

        payload = {
            "hostId": host["hostId"],
            "tenantName": host["tenant"],
            "serviceType": host["service"],
            "cpuUsagePercent": cpu_pct,
            "memoryUsagePercent": mem_pct,
            "apiLatencyMs": latency_ms,
        }

        try:
            resp = requests.post(
                API_URL,
                json=payload,
                headers={"x-agent-key": API_KEY},
                timeout=5,
            )
            resp.raise_for_status()
            logging.info("Pushed metrics for %s -> CPU: %s%% | Status: %s", host["hostId"], cpu_pct, resp.status_code)
        except requests.RequestException as exc:
            logging.error("Failed to push telemetry for %s: %s", host["hostId"], exc)

if __name__ == "__main__":
    logging.info("Starting CloudGuard Python Telemetry Agent...")
    while True:
        collect_and_push()
        time.sleep(5)
