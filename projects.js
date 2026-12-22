const services={
 ec2:['ec2','Amazon EC2'],ecs:['elastic-container-service','Amazon ECS'],fg:['fargate','AWS Fargate'],alb:['elastic-load-balancing','Load balancer'],s3:['simple-storage-service-s3','Amazon S3'],blob:['blob-storage','Azure Blob'],gh:['github','GitHub'],actions:['github-actions','GitHub Actions'],docker:['docker','Docker Hub'],nginx:['nginx','Nginx'],mongo:['mongodb','MongoDB Atlas'],api:['api-gateway','API Gateway'],sfn:['step-functions','Step Functions'],lambda:['lambda','AWS Lambda'],bedrock:['bedrock','Amazon Bedrock'],ddb:['dynamodb','DynamoDB'],cw:['cloudwatch','CloudWatch'],php:['php','PHP'],mysql:['mysql','MySQL']
};
const projects=[
 {
  name:'LSINT deployment on EC2',kind:'cloud',art:0,label:'CI/CD · Forked repositories',icons:['actions','docker','ec2'],
  summary:'I gave the Next.js frontend and Node.js API separate release pipelines so either service could ship on its own.',
  lanes:[
   ['Release pipeline',['gh','Push to main'],['actions','Build image'],['docker','Publish image'],['ec2','Pull & restart']],
   ['Application requests',['nginx','Route request'],['ec2','Node.js API'],['mongo','Read or write']]
  ],
  decision:'The frontend image uses a multi-stage build and serves Next.js on port 3000. The API image installs production dependencies and starts on port 5000. Each GitHub Actions workflow publishes an image, connects to the EC2 host and updates just its own Docker Compose service.',
  check:'If the UI loads but the API fails, I’d check the API URL baked into the frontend build, test the backend on the host and compare the Nginx upstream with the running container port.',
  next:'Both workflows publish the latest tag. I’d add a commit SHA tag so the previous version can be identified and restored without rebuilding it.',
  repos:[['Frontend fork','LSINT-Frontend'],['Backend fork','LSINT-Backend'],['Deployment workflow','LSINT-Frontend/blob/main/.github/workflows/cicd.yml']]
 },
 {
  name:'AWS incident triage agent',kind:'ai',art:3,label:'AI operations · Prototype',icons:['bedrock','sfn','lambda'],
  summary:'I used Bedrock and Step Functions to route incidents, investigate possible causes and request approval for proposed fixes.',
  lanes:[
   ['Triage path',['api','Incident report'],['sfn','Route incident'],['lambda','Triage agent'],['bedrock','Assess severity']],
   ['Approval path',['sfn','Wait for review'],['lambda','Check status'],['ddb','Approval record']]
  ],
  decision:'The state machine routes an incident to escalation, automatic resolution or deeper analysis. On the analysis path, a second agent investigates the cause before a remediation plan is proposed. Step Functions keeps the routing decisions visible outside the model.',
  check:'For a proposed change that needs approval, the workflow waits five minutes between checks. A rejection sends the incident to a person. The approved branch currently records a status using a Pass state. It does not perform the repair.',
  next:'I’d add a review deadline, test duplicate approvals and require a recovery check before a successful notification can go out.',
  repos:[['GitHub repository','ai-agent-on-aws'],['State machine','ai-agent-on-aws/blob/main/step-functions/incident-workflow.json'],['Triage code','ai-agent-on-aws/blob/main/lambda-functions/agent-triage/lambda_function.py']]
 },
 {
  name:'Blue-green releases on ECS',kind:'cloud',art:1,label:'Release engineering',icons:['ecs','fg'],
  summary:'I kept two application versions available during a release so traffic could return to the previous version if a check failed.',
  lanes:[
   ['Before the switch',['alb','Live requests'],['ecs','Blue revision'],['fg','Current tasks']],
   ['After the switch',['alb','Live requests'],['ecs','Green revision'],['fg','New tasks']]
  ],
  decision:'I separated starting a new version from sending traffic to it. The green tasks can start while blue continues to serve requests. Keeping both available during the observation period gives the team a rollback option at the cost of extra compute.',
  check:'I’d compare server errors and response times against the previous release, then run a request through a critical application route. A passing health endpoint alone can miss a broken checkout.',
  next:'The interactive exercise below models a threshold of more than 2% server errors in two consecutive minutes. Its traffic and metrics are simulated.',
  repos:[],lab:true
 },
 {
  name:'Cross-cloud backups',kind:'cloud',art:2,label:'Disaster recovery · Design',icons:['s3','blob'],
  summary:'I designed a backup strategy across Amazon S3 and Azure Blob Storage, balancing retention costs with recovery needs.',
  lanes:[
   ['Cross-cloud copy',['s3','Source objects'],['transfer','Copy and verify'],['blob','Backup objects']],
   ['Recovery check',['blob','Select version'],['restore','Isolated restore'],['verify','Compare files']]
  ],
  decision:'The design keeps a second copy with another provider. A separate transfer process connects the two object stores. Lifecycle rules let older backups move to lower-cost tiers, while recently created copies stay easier to retrieve.',
  check:'I’d restore a known sample into an isolated location, compare the restored files with their originals and record both the age of the latest usable copy and the elapsed restore time.',
  next:'Cross-cloud transfer and retrieval charges belong in the cost calculation. I’d choose the storage tier only after agreeing how much data loss and downtime the application can tolerate.',
  repos:[]
 },
 {
  name:'CareConnect on Bedrock',kind:'ai',art:4,label:'AgentCore · Educational lab',icons:['bedrock','ddb','sfn'],
  summary:'I built a patient-support reference project with seven agents, synthetic records and a human review path for clinical questions.',
  lanes:[
   ['Routine question',['api','User question'],['bedrock','AgentCore'],['s3','Source content'],['verify','Verify citations']],
   ['Clinical escalation',['bedrock','Flag question'],['ddb','Create ticket'],['sfn','Route ticket'],['person','Human review']]
  ],
  decision:'A supervisor coordinates specialist agents for a fictional hospital. Routine answers must be grounded in approved documents. Clinical questions go to a human reviewer, and actions such as refill requests are staged for approval.',
  check:'The console and SDK walkthroughs cover the same design. The evaluation lab uses traces and test cases to check whether requests take the expected path. All records in this educational project are synthetic.',
  next:'I’d test two similar prompts side by side. A question about visiting hours should cite a source. A request for clinical guidance should produce an escalation ticket.',
  repos:[['GitHub repository','Riverside-careconnect-patient-assistant'],['Full architecture','Riverside-careconnect-patient-assistant/blob/main/images/full-architecture.png'],['Evaluation notebook','Riverside-careconnect-patient-assistant/blob/main/sdk/lab-07-observability-eval.ipynb']]
 },
 {
  name:'Blood bank on AWS',kind:'cloud',art:5,label:'Web application · Deployment lab',icons:['ec2','php','mysql'],
  summary:'I deployed a PHP and MySQL application on EC2 for donor registration and blood-group searches, with static assets in S3.',
  lanes:[
   ['Search path',['person','Search form'],['ec2','Linux web host'],['php','Query handler'],['mysql','Donor records']],
   ['Deployment path',['s3','Project files'],['ec2','Web directory']]
  ],
  decision:'I used this project to follow a request from the browser through the web server and PHP to MySQL. The deployment guide covers an EC2-hosted database and describes RDS as an optional alternative.',
  check:'If the form loads but returns no matches, I’d submit a known test record, check the PHP logs, confirm database connectivity and compare the search filters with the stored fields.',
  next:'Before any real-world use, I’d use synthetic test records for integration tests, review access to donor information and separate database credentials from the application source.',
  repos:[['GitHub repository','AWS-Blood-Bank-Management-System'],['Search handler','AWS-Blood-Bank-Management-System/blob/main/bloodbank/search1.php']]
 }
];
