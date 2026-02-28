from flask import Flask, request, jsonify
from flask_cors import CORS
import boto3
import os
from dotenv import load_dotenv
from datetime import date, datetime, timedelta


load_dotenv()

app = Flask(__name__)
CORS(app)

AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")

# Must always use 'us-east-1' for Cost Explorer
ce_client = boto3.client(
    'ce',
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY,
    region_name='us-east-1'
)

# EC2 (your own region)
ec2_client = boto3.client(
    'ec2',
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY,
    region_name='ap-south-1'
)
@app.route("/debug/creds")
def debug_creds():
    return jsonify({
        "AWS_ACCESS_KEY": os.getenv("AWS_ACCESS_KEY_ID"),
        "AWS_SECRET_KEY": os.getenv("AWS_SECRET_ACCESS_KEY")
    })


@app.route("/")
def home():
    return jsonify({"message": "✅ AWS Cost Optimization Backend Running!"})

@app.route("/cost/total", methods=["GET"])
def get_total_cost():
    # You can adjust the start date if needed
    start_date = "2025-01-01"  # for example, start of the year or your account creation
    end_date = str(date.today() + timedelta(days=1))

    response = ce_client.get_cost_and_usage(
        TimePeriod={
            'Start': start_date,
            'End': end_date
        },
        Granularity='MONTHLY',
        Metrics=['UnblendedCost']
    )

    total_cost = 0.0
    monthly_data = []

    for result in response['ResultsByTime']:
        amount = float(result['Total']['UnblendedCost']['Amount'])
        total_cost += amount
        monthly_data.append({
            "month": result['TimePeriod']['Start'],
            "cost": round(amount, 4)
        })

    return jsonify({
        "start_date": start_date,
        "end_date": end_date,
        "total_cost": round(total_cost, 4),
        "currency": response['ResultsByTime'][0]['Total']['UnblendedCost']['Unit'],
        "monthly_breakdown": monthly_data
    })

@app.route("/usage/ec2", methods=["GET"])
def ec2_usage_summary():
    instances = ec2_client.describe_instances()
    total_running = 0
    instance_types = {}

    for reservation in instances['Reservations']:
        for instance in reservation['Instances']:
            if instance['State']['Name'] == 'running':
                total_running += 1
                itype = instance['InstanceType']
                instance_types[itype] = instance_types.get(itype, 0) + 1

    return jsonify({
        "total_running_instances": total_running,
        "instance_type_distribution": instance_types
    })

@app.route("/usage/s3", methods=["GET"])
def s3_usage_summary():
    import boto3

    s3 = boto3.client(
        's3',
        aws_access_key_id=AWS_ACCESS_KEY,
        aws_secret_access_key=AWS_SECRET_KEY,
        region_name='ap-south-1'
    )

    try:
        buckets = s3.list_buckets()
        bucket_data = []
        total_size_bytes = 0

        for bucket in buckets.get('Buckets', []):
            bucket_name = bucket['Name']
            location = s3.get_bucket_location(Bucket=bucket_name).get('LocationConstraint') or 'us-east-1'

            # Use region-specific resource
            s3_resource = boto3.resource(
                's3',
                aws_access_key_id=AWS_ACCESS_KEY,
                aws_secret_access_key=AWS_SECRET_KEY,
                region_name=location
            )

            bucket_obj = s3_resource.Bucket(bucket_name)
            bucket_size = 0

            for obj in bucket_obj.objects.all():
                bucket_size += obj.size

            total_size_bytes += bucket_size

            bucket_data.append({
                "bucket_name": bucket_name,
                "region": location,
                "size_kb": round(bucket_size / 1024, 2)
            })

        return jsonify({
            "total_buckets": len(buckets.get('Buckets', [])),
            "total_storage_kb": round(total_size_bytes / 1024, 2),
            "buckets": bucket_data
        })

    except Exception as e:
        return jsonify({"error": str(e)})

# Monthly AWS cost
@app.route("/cost/monthly", methods=["GET"])
def get_monthly_cost():
    today = date.today()
    start = today.replace(day=1)
    end = today + timedelta(days=1)

    response = ce_client.get_cost_and_usage(
        TimePeriod={'Start': str(start), 'End': str(end)},
        Granularity='MONTHLY',
        Metrics=['UnblendedCost']
    )

    amount = response['ResultsByTime'][0]['Total']['UnblendedCost']['Amount']
    currency = response['ResultsByTime'][0]['Total']['UnblendedCost']['Unit']

    return jsonify({
        "month": start.strftime("%B %Y"),
        "total_cost": round(float(amount), 4),
        "currency": currency
    })


# ✅ Weekly cost breakdown
@app.route("/cost/weekly", methods=["GET"])
def get_weekly_cost():
    end = date.today()
    start = end - timedelta(days=7)

    response = ce_client.get_cost_and_usage(
        TimePeriod={'Start': str(start), 'End': str(end)},
        Granularity='DAILY',
        Metrics=['UnblendedCost']
    )

    data = [
        {"date": day['TimePeriod']['Start'], 
         "cost": round(float(day['Total']['UnblendedCost']['Amount']), 4)}
        for day in response['ResultsByTime']
    ]

    return jsonify({"weekly_cost": data})


@app.route("/credits/usage", methods=["GET"])
def get_credit_usage():
    import datetime
    today = datetime.date.today()
    start = today.replace(day=1)
    end = today + datetime.timedelta(days=1)

    response = ce_client.get_cost_and_usage(
        TimePeriod={'Start': str(start), 'End': str(end)},
        Granularity='MONTHLY',
        Metrics=['UnblendedCost'],
        GroupBy=[{'Type': 'DIMENSION', 'Key': 'RECORD_TYPE'}]
    )

    credits = 0
    actual_cost = 0

    for group in response['ResultsByTime'][0]['Groups']:
        record_type = group['Keys'][0]
        amount = float(group['Metrics']['UnblendedCost']['Amount'])
        if record_type == "Credit":
            credits += abs(amount)
        elif record_type == "Usage":
            actual_cost += amount

    return jsonify({
        "credits_used_usd": round(credits, 4),
        "billable_cost_usd": round(actual_cost, 4),
        "covered_by_credits": credits >= actual_cost
    })


# ✅ Cost by AWS Service
@app.route("/cost/by-service", methods=["GET"])
def get_cost_by_service():
    from datetime import datetime, timedelta
    end = datetime.utcnow().date()
    start = end - timedelta(days=30)

    response = ce_client.get_cost_and_usage(
        TimePeriod={'Start': str(start), 'End': str(end)},
        Granularity='MONTHLY',
        Metrics=['UnblendedCost', 'UsageQuantity'],
        GroupBy=[{'Type': 'DIMENSION', 'Key': 'SERVICE'}]
    )

    services = []
    for group in response['ResultsByTime'][0]['Groups']:
        service_name = group['Keys'][0]
        cost = float(group['Metrics']['UnblendedCost']['Amount'])
        usage = float(group['Metrics']['UsageQuantity']['Amount'])

        # Convert S3 usage to KB (if in GB)
        if "Simple Storage Service" in service_name:
            usage_kb = usage * (1024 * 1024)  # 1 GB = 1024 * 1024 KB
            services.append({
                "service": service_name,
                "cost_usd": round(cost, 4),
                "usage_kb": round(usage_kb, 2)
            })
        else:
            services.append({
                "service": service_name,
                "cost_usd": round(cost, 4),
                "usage": round(usage, 2)
            })

    return jsonify({
        "start_date": str(start),
        "end_date": str(end),
        "currency": "USD",
        "service_costs": services
    })




# ✅ EC2 instance details
@app.route("/ec2/usage", methods=["GET"])
def get_ec2_usage():
    instances = ec2_client.describe_instances()
    data = []

    for reservation in instances['Reservations']:
        for instance in reservation['Instances']:
            data.append({
                "InstanceId": instance.get('InstanceId'),
                "Type": instance.get('InstanceType'),
                "State": instance['State']['Name'],
                "LaunchTime": str(instance.get('LaunchTime')),
                "PublicIP": instance.get('PublicIpAddress', 'N/A')
            })

    return jsonify({"instances": data})


@app.route("/billing/alert", methods=["POST"])
def create_billing_alert():
    from flask import request

    data = request.json
    threshold = float(data.get("threshold"))
    email = data.get("email")

    if not threshold or not email:
        return jsonify({"error": "threshold and email are required"}), 400

    # SNS client (must be in us-east-1)
    sns = boto3.client(
        "sns",
        aws_access_key_id=AWS_ACCESS_KEY,
        aws_secret_access_key=AWS_SECRET_KEY,
        region_name="us-east-1"
    )

    # 1️⃣ Create SNS Topic
    topic = sns.create_topic(Name="BillingAlertTopic")
    topic_arn = topic["TopicArn"]

    # 2️⃣ Subscribe the provided email
    sns.subscribe(
        TopicArn=topic_arn,
        Protocol="email",
        Endpoint=email
    )

    # 3️⃣ Create CloudWatch Alarm
    cloudwatch = boto3.client(
        "cloudwatch",
        aws_access_key_id=AWS_ACCESS_KEY,
        aws_secret_access_key=AWS_SECRET_KEY,
        region_name="us-east-1"
    )

    cloudwatch.put_metric_alarm(
        AlarmName="BillingAlert_Threshold_" + str(threshold),
        MetricName="EstimatedCharges",
        Namespace="AWS/Billing",
        Statistic="Maximum",
        Period=21600,  # 6 hours
        EvaluationPeriods=1,
        Threshold=threshold,
        ComparisonOperator="GreaterThanOrEqualToThreshold",
        Dimensions=[{"Name": "Currency", "Value": "USD"}],
        AlarmActions=[topic_arn]
    )

    return jsonify({
        "message": "Billing alert created. Please check your email for SNS confirmation.",
        "threshold_usd": threshold,
        "email": email
    })

@app.route("/billing/credit-alert", methods=["POST"])
def credit_alert():
    data = request.json
    threshold = float(data.get("threshold", 20))  # e.g., alert if credits < 20
    email = data.get("email")

    if not email:
        return jsonify({"error": "Email is required"}), 400

    # 1️⃣ Fetch current credit balance
    ce = boto3.client(
        'ce',
        aws_access_key_id=AWS_ACCESS_KEY,
        aws_secret_access_key=AWS_SECRET_KEY,
        region_name='us-east-1'
    )

    response = ce.get_cost_and_usage(
        TimePeriod={
            "Start": "2025-01-01",
            "End": datetime.now().strftime("%Y-%m-%d")
        },
        Granularity="MONTHLY",
        Metrics=["UnblendedCost"],
        Filter={
            "Dimensions": {
                "Key": "RECORD_TYPE",
                "Values": ["Credit"]
            }
        }
    )

    total_credit_used = 0
    for month in response["ResultsByTime"]:
        monthly_credit = float(month["Total"]["UnblendedCost"]["Amount"])
        total_credit_used += abs(monthly_credit)

    INITIAL_CREDITS = 100  # Set your total credits here
    credits_left = INITIAL_CREDITS - total_credit_used

    # 2️⃣ If credits are lower than threshold → send alert
    if credits_left <= threshold:
        sns = boto3.client(
            'sns',
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY,
            region_name='us-east-1'
        )

        topic = sns.create_topic(Name="CreditAlertTopic")
        topic_arn = topic["TopicArn"]

        sns.subscribe(TopicArn=topic_arn, Protocol="email", Endpoint=email)
        sns.publish(
            TopicArn=topic_arn,
            Subject="AWS Credit Alert",
            Message=f"Your AWS credits are running low!\nCredits Left: ${credits_left:.2f}"
        )

        return jsonify({
            "status": "alert_triggered",
            "credits_left": credits_left
        })

    return jsonify({
        "status": "ok",
        "credits_left": credits_left
    })


@app.route("/billing/credit-alert", methods=["POST"])
def create_credit_alert():
    data = request.get_json()
    threshold = data.get("threshold")
    email = data.get("email")

    if threshold is None or threshold <= 0:
        return jsonify({"error": "Invalid credit threshold"}), 400

    try:
        ce = boto3.client(
            'ce',
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY,
            region_name='us-east-1'
        )

        response = ce.put_anomaly_subscription(
            Subscription={
                "Frequency": "DAILY",
                "MonitorArnList": ["arn:aws:ce::aws::monitor/ServiceMonitor"],
                "Subscribers": [
                    {
                        "Type": "EMAIL",
                        "Address": email
                    }
                ],
                "Threshold": threshold,       # **Credits threshold**
                "SubscriptionName": "CreditUsageAlert"
            }
        )

        return jsonify({"message": "Credit usage alert created successfully!"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)

@app.route("/usage/free-tier", methods=["GET"])
def get_free_tier_usage():
    try:
        end = date.today()
        start = end - timedelta(days=90)

        response = ce_client.get_cost_and_usage(
            TimePeriod={
                'Start': str(start),
                'End': str(end)
            },
            Granularity='MONTHLY',
            Metrics=['UnblendedCost'],
            Filter={
                'Dimensions': {
                    'Key': 'RECORD_TYPE',
                    'Values': ['Credit']  # Free credits and promotional credits
                }
            }
        )

        credits_data = []
        total_credits = 0.0

        for result in response['ResultsByTime']:
            month = result['TimePeriod']['Start']
            amount = float(result['Total']['UnblendedCost']['Amount'])
            total_credits += amount
            credits_data.append({
                "month": month,
                "credits_used": abs(amount)
            })

        return jsonify({
            "currency": "USD",
            "total_credits_used": abs(total_credits),
            "monthly_breakdown": credits_data
        })

    except Exception as e:
        return jsonify({"error": str(e)})
