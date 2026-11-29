FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Lancer le consommateur RabbitMQ (pas l'API)
CMD ["python", "consumer.py"]