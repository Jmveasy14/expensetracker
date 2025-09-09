import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as path from 'path';

// Create a custom stack for our resources
const backend = defineBackend({
  auth,
  data,
});

// Create a custom CDK stack for additional resources
const customStack = backend.createStack('CustomResources');

// Configure the CDK app and stack
const app = new cdk.App();
const stack = new cdk.Stack(app, 'ExpenseTrackerStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || 'unknown-account',
    region: process.env.CDK_DEFAULT_REGION || 'unknown-region',
  },
  crossRegionReferences: true,
});

// Add any custom CDK resources here if needed
// Example: S3 bucket for file storage
const assetBucket = new s3.Bucket(stack, 'ExpenseAssets', {
  versioned: true,
  removalPolicy: cdk.RemovalPolicy.DESTROY,
  autoDeleteObjects: true,
});

// Add outputs that might be needed for your application
backend.addOutput({
  custom: {
    assetBucketName: assetBucket.bucketName,
    assetBucketArn: assetBucket.bucketArn,
  },
});

// Ensure the CDK app is synthesized
app.synth();
