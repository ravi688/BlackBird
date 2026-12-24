import os
import sys
import boto3
from botocore.exceptions import ClientError, BotoCoreError

R2_BUCKET="my-new-test-bucket"

def generate_presigned_url_for_upload(key: str, expires: int) -> str:
    if not 1 <= expires <= 604800:
        raise ValueError("Expiration must be between 1 and 604800 seconds.")

    # R2 credentials
    account_id = os.environ.get("R2_ACCOUNT_ID")
    access_key = os.environ.get("R2_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY")

    if not all([account_id, access_key, secret_key]):
        raise Exception("Error: Missing R2 credentials.")

    endpoint_url = (
        f"https://{account_id}.r2.cloudflarestorage.com"
    )

    # Initialize S3 client
    s3 = boto3.client(
        service_name="s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto"
    )

    # Generate presigned GET URL
    url = s3.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": R2_BUCKET,
                "Key": key,
                "ContentType" : "application/octet-stream"
            },
            ExpiresIn=expires
        )

    return url  

def generate_presigned_url_for_download(key: str, expires: int) -> str:
    if not 1 <= expires <= 604800:
        raise ValueError("Expiration must be between 1 and 604800 seconds.")

    # R2 credentials
    account_id = os.environ.get("R2_ACCOUNT_ID")
    access_key = os.environ.get("R2_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY")

    if not all([account_id, access_key, secret_key]):
        raise Exception("Error: Missing R2 credentials.")

    endpoint_url = (
        f"https://{account_id}.r2.cloudflarestorage.com"
    )

    # Initialize S3 client
    s3 = boto3.client(
        service_name="s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto"
    )

    # Generate presigned GET URL
    url = s3.generate_presigned_url(
            ClientMethod="get_object",
            Params={
                "Bucket": R2_BUCKET,
                "Key": key
            },
            ExpiresIn=expires
        )

    return url

def ensure_file_existence(key: str) -> bool:
    # R2 credentials
    account_id = os.environ.get("R2_ACCOUNT_ID")
    access_key = os.environ.get("R2_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY")

    if not all([account_id, access_key, secret_key]):
        raise Exception("Error: Missing R2 credentials.")

    endpoint_url = (
        f"https://{account_id}.r2.cloudflarestorage.com"
    )

    # Initialize S3 client
    s3 = boto3.client(
        service_name="s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto"
    )

    try:
        s3.head_object(Bucket=R2_BUCKET, Key=key)
        return True
    except (ClientError) as e:
        print(f"Error : {e}", file=sys.stderr)
        if e.response["ResponseMetadata"]["HTTPStatusCode"] == 404:
            return False
