#!/bin/bash
BUCKET=lakeside-mutual-frontend
REGION=ap-south-1
CF_ID=YOUR_CLOUDFRONT_DISTRIBUTION_ID

echo Building React frontends...
for app in customer-portal agent-portal policy-portal; do
  (cd frontend/$app && npm run build)
done

echo Uploading to S3...
aws s3 sync frontend/customer-portal/dist s3://$BUCKET/customer-portal --delete
aws s3 sync frontend/agent-portal/dist s3://$BUCKET/agent-portal --delete
aws s3 sync frontend/policy-portal/dist s3://$BUCKET/policy-portal --delete

echo Invalidating CloudFront cache...
aws cloudfront create-invalidation --distribution-id $CF_ID --paths "/*"
echo Frontends deployed to CloudFront!