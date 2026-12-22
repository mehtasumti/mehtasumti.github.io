// Each case contains two decisions. The sample values are illustrative.
const incidents = [
 {
  title:'Checkout failures', service:'Amazon ECS', icon:'elastic-container-service',
  headline:'Would you roll back this release?',
  brief:'Both versions pass the health check, but customers see errors after traffic switches to green.',
  metric:'Checkout 5xx rate', trend:[0.1,0.2,0.1,0.1,0.2,0.1,4.5,7.3],unit:'%',mark:'Traffic switched',baseline:6,
  steps:[
   ['Green is live. The rollback rule is more than 2% errors for two consecutive minutes. In the first minute, checkout failed 45 times in 1,000 requests. What do you check next?',
    ['First minute','4.5%','Health check','Passing'],1,
    ['Declare success because the health check passed','A health check can pass while the checkout route is broken. Check the requests customers actually make.'],
    ['Compare the next minute of checkout errors with the threshold','The next sample tests whether the error spike persists for the full window. Keep blue available while observing.'],
    ['Double the number of green tasks','There is no evidence of a capacity problem. More tasks could simply serve more of the same errors.']],
   ['In the next minute, 73 of 1,000 checkout requests fail. Blue is still available and had a 0.1% baseline. What action meets the rollback rule?',
    ['Minute one','4.5%','Minute two','7.3%'],0,
    ['Return traffic to blue and verify checkout','Both minutes exceeded 2%. After the switch, checkout returns to one failure per 1,000 requests.'],
    ['Keep green live for another release cycle','The threshold has already been breached twice. Waiting exposes more customers to errors.'],
    ['Restart the healthy blue tasks','Restarting the fallback risks removing the quickest recovery path. Green is still serving the failures.']]
  ],
  lesson:'A passing health check only proves the endpoint it tests. Track customer-facing routes during a release and verify them again after rollback.'
 },
 {
  title:'Unhealthy web targets', service:'Load Balancing', icon:'elastic-load-balancing',
  headline:'EC2 is running. Why is the site down?',
  brief:'A deployment changed the application routes. The load balancer now reports zero healthy targets.',
  metric:'Healthy targets',trend:[3,3,3,3,3,2,1,0],unit:'',mark:'App release',baseline:5,
  steps:[
   ['All three instances are running and CPU is low. Where would you start to explain the sudden drop in healthy targets?',
    ['Healthy targets','0 of 3','Average CPU','14%'],2,
    ['Add three more instances from the same image','If the image changed the health endpoint, the new instances will fail the same check. First identify why the targets failed.'],
    ['Change the public DNS record','The load balancer is receiving traffic. A DNS change cannot explain why its own target checks are failing.'],
    ['Read the target health reason codes and test the configured path','The target group reports a response code mismatch. A request to /health returns 404.']],
   ['The old probe uses /health. The release moved the readiness check to /ready, which returns 200 on all targets. What would you change?',
    ['/health','404','/ready','200'],1,
    ['Accept 404 as a successful health response','That would mark a missing endpoint as healthy and hide future regressions.'],
    ['Point the health check to /ready and confirm all targets recover','The readiness route succeeds. After the configured healthy threshold, all three targets return to service.'],
    ['Increase the health check timeout','A fast 404 is a path mismatch. Waiting longer does not turn it into a successful check.']]
  ],
  lesson:'Include the readiness path in your release tests. After recovery, check the target count and make a real request through the load balancer.'
 },
 {
  title:'S3 access denied', service:'Amazon S3', icon:'simple-storage-service-s3',
  headline:'Why can the app list files but not read them?',
  brief:'The reporting service can see object names in S3. Every request to open this morning’s reports returns 403.',
  metric:'Denied reads per minute',trend:[0,0,0,0,4,11,16,22],unit:'',mark:'Role changed',baseline:4,
  steps:[
   ['The app uses an IAM role. Listing the bucket succeeds, but downloading a report fails. What is the most useful comparison?',
    ['ListObjectsV2','200','GetObject','403'],0,
    ['Compare the active role’s list and object-read permissions','Listing and downloading are distinct actions. The role allows s3:ListBucket but has no s3:GetObject grant.'],
    ['Increase the application’s connection timeout','The app received a 403 response from S3. The request reached the service.'],
    ['Increase the EC2 instance size','Extra compute does not change which S3 actions the app role can perform.']],
   ['The job needs only reports under daily/ in the example bucket reports-demo. No other policy denies access, and the files use SSE-S3. Which change fits?',
    ['Needed action','GetObject','Allowed prefix','daily/'],2,
    ['Add another ListBucket grant','The job already lists the bucket. The failure happens when it requests the object body.'],
    ['Allow GetObject only on the bucket ARN','A bucket ARN alone does not refer to the objects underneath it. Use an object resource with the required prefix.'],
    ['Allow GetObject on arn:aws:s3:::reports-demo/daily/*','The job can now read the intended reports. A test outside daily/ remains denied.']]
  ],
  lesson:'Match the API operation to its resource. Validate both the permitted request and a request that should stay blocked.'
 },
 {
  title:'Duplicate messages',service:'AWS Lambda',icon:'lambda',
  headline:'Why did nine orders run twice?',
  brief:'A Lambda function processes SQS messages in batches. One malformed order triggers repeat processing of the other nine.',
  metric:'Repeated order attempts',trend:[0,0,0,0,9,9,18,27],unit:'',mark:'Bad message',baseline:4,
  steps:[
   ['The standard queue sends a batch of ten orders. Nine succeed before the last record throws an exception. The full batch is delivered again. What would you inspect?',
    ['Batch size','10','Failed records','1'],1,
    ['Check the API Gateway timeout','The event source is SQS. The redelivery path starts at the queue and the function.'],
    ['Check whether the handler fails the entire batch','The handler throws on a single error. Lambda treats the whole batch as failed and the messages become visible again.'],
    ['Reduce the memory limit','The exception is tied to one malformed order. Memory changes do not isolate the failed record.']],
   ['Which change lets Lambda retry just the failed message while keeping repeat deliveries safe?',
    ['Valid orders','9','Invalid orders','1'],2,
    ['Always return success for the batch','The failed order would be acknowledged along with the successful orders and could be lost.'],
    ['Raise the batch size to 100','More valid orders could now be replayed if one bad record fails the batch.'],
    ['Enable partial batch responses, return failed IDs and deduplicate orders','The handler catches record-level errors and reports failed message IDs. An order key prevents repeated side effects.']]
  ],
  lesson:'Use ReportBatchItemFailures with per-record handling. Route repeatedly failing messages to a dead-letter queue and keep the consumer idempotent.'
 },
 {
  title:'Unexpected AWS spend',service:'Amazon VPC',icon:'cloudwatch',
  headline:'The bill jumped. What changed?',
  brief:'A nightly backup started sending much more traffic through the NAT gateway. The application still serves the same number of users.',
  metric:'Daily NAT data processed',trend:[12,11,12,11,12,70,180,240],unit:' GB',mark:'Backup enabled',baseline:5,
  steps:[
   ['EC2 hours are flat. The billing report shows an increase in NAT gateway data processing. What evidence would you collect next?',
    ['Before','12 GB/day','Now','240 GB/day'],2,
    ['Purchase a compute commitment','The increase is in network processing. A compute commitment targets a different charge.'],
    ['Reduce the size of the database','The data does not point to the database instance class. Check the transfer path first.'],
    ['Correlate NAT byte metrics and flow logs with the backup window','The spike matches traffic from private instances to S3 in the same AWS Region.']],
   ['The backup uploads to same-Region S3. The private subnet has a default route through NAT and no S3 endpoint. How would you avoid sending that traffic through NAT?',
    ['Destination','Amazon S3','Region','Same'],0,
    ['Add an S3 gateway endpoint to the relevant route tables and test uploads','The S3 route uses the endpoint. The next backup succeeds while NAT volume falls close to baseline.'],
    ['Move objects to an archive tier','Changing storage tiers affects storage and retrieval pricing, not the route taken by uploads.'],
    ['Add another NAT gateway for the same route','An extra gateway does not remove per-byte NAT processing for these uploads.']]
  ],
  lesson:'Verify the new path with one successful backup and a comparison of NAT bytes. Check the next cost report separately because billing data arrives later.'
 },
 {
  title:'Outdated AI answers',service:'Amazon Bedrock',icon:'bedrock',
  headline:'Why is the assistant quoting an old policy?',
  brief:'The support assistant cites the previous policy even after the team replaces the handbook in S3.',
  metric:'Stale answers in 20 tests',trend:[0,0,0,0,5,10,12,14],unit:'',mark:'Policy changed',baseline:4,
  steps:[
   ['Fourteen of twenty test questions return outdated answers. How would you separate a retrieval problem from a generation problem?',
    ['Stale answers','14 of 20','New handbook','v3'],1,
    ['Make the answers shorter','A word limit changes presentation. It does not reveal which documents the model received.'],
    ['Inspect the retrieved passages and their source versions','The retrieval test returns only version 2 passages. The assistant never saw the revised policy.'],
    ['Increase the model temperature','Sampling changes cannot supply a missing source document. Check what context was retrieved.']],
   ['The new S3 file is correct. The last successful data source sync predates the upload. What should happen before the next release?',
    ['Indexed version','v2','Source version','v3'],0,
    ['Sync the data source, inspect citations and rerun the test set','The updated passages appear in retrieval and all twenty test questions now cite the expected policy version.'],
    ['Remove citations from the interface','Hiding citations makes outdated answers harder to detect and leaves the old passages in place.'],
    ['Switch to a larger model with the same retrieved text','A different model still receives the old policy. Update the knowledge base first.']]
  ],
  lesson:'Test the retrieved evidence separately from the final answer. Include document versions and expected citations in the release checks.'
 }
];
