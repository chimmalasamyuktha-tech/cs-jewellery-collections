import os
import boto3

AWS_REGION = os.environ.get("AWS_REGION", "ap-south-1")
TABLE_PREFIX = os.environ.get("DYNAMODB_TABLE_PREFIX", "SriAnandha_")

dynamodb = boto3.client("dynamodb", region_name=AWS_REGION)

TABLE_DEFINITIONS = [
    {
        "TableName": f"{TABLE_PREFIX}Users",
        "KeySchema": [{"AttributeName": "userId", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "userId", "AttributeType": "S"}],
    },
    {
        "TableName": f"{TABLE_PREFIX}Products",
        "KeySchema": [{"AttributeName": "id", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "id", "AttributeType": "S"}],
    },
    {
        "TableName": f"{TABLE_PREFIX}Wishlist",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "productId", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "productId", "AttributeType": "S"},
        ],
    },
    {
        "TableName": f"{TABLE_PREFIX}Cart",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "productId", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "productId", "AttributeType": "S"},
        ],
    },
    {
        "TableName": f"{TABLE_PREFIX}Orders",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "orderId", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "orderId", "AttributeType": "S"},
        ],
    },
    {
        "TableName": f"{TABLE_PREFIX}Coupons",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "code", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "code", "AttributeType": "S"},
        ],
    },
]


def create_tables():
    existing = dynamodb.list_tables()["TableNames"]
    for table in TABLE_DEFINITIONS:
        if table["TableName"] in existing:
            print(f"Table {table['TableName']} already exists.")
            continue
        dynamodb.create_table(
            TableName=table["TableName"],
            KeySchema=table["KeySchema"],
            AttributeDefinitions=table["AttributeDefinitions"],
            BillingMode="PAY_PER_REQUEST",
        )
        print(f"Created DynamoDB table: {table['TableName']}")


if __name__ == "__main__":
    create_tables()
