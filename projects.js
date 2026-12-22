const services={
 ec2:['ec2','Amazon EC2'],ecs:['elastic-container-service','Amazon ECS'],fg:['fargate','AWS Fargate'],alb:['elastic-load-balancing','Load balancer'],s3:['simple-storage-service-s3','Amazon S3'],blob:['blob-storage','Azure Blob'],gh:['github','GitHub'],actions:['github-actions','GitHub Actions'],docker:['docker','Docker Hub'],nginx:['nginx','Nginx'],mongo:['mongodb','MongoDB Atlas'],api:['api-gateway','API Gateway'],sfn:['step-functions','Step Functions'],lambda:['lambda','AWS Lambda'],agentcore:['agentcore','AgentCore'],bedrock:['bedrock','Amazon Bedrock'],ddb:['dynamodb','DynamoDB'],cw:['cloudwatch','CloudWatch'],php:['php','PHP'],mysql:['mysql','MySQL']
};
const projects=[
 {
  name:'LSINT deployment on EC2',kind:'cloud',art:0,label:'CI/CD · Forked repositories',icons:['actions','docker','ec2'],
  problem:"The frontend and API shared a host. A change to one service shouldn’t force a release of both.",
  summary:"I built separate GitHub Actions pipelines for the Next.js frontend and Node.js API on EC2.",
  result:"Each pipeline rebuilds and restarts only its own Docker Compose service. The other service keeps running.",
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
  problem:"When an incident arrives, the team needs to assess severity quickly and keep a person in control of sensitive fixes.",
  summary:"I combined Bedrock, Lambda and Step Functions to triage incidents and request approval for changes.",
  result:"The prototype routes incidents by severity and records approvals in DynamoDB. A proposed fix stops at the approval record, before any infrastructure changes.",
  lanes:[
   ['Triage path',['api','Incident report'],['sfn','Route incident'],['lambda','Triage agent'],['bedrock','Assess severity']],
   ['Approval path',['sfn','Wait for review'],['lambda','Check status'],['ddb','Approval record']]
  ],
  decision:'The state machine routes an incident to escalation, automatic resolution or deeper analysis. On the analysis path, a second agent investigates the cause before a remediation plan is proposed. Step Functions keeps the routing decisions visible outside the model.',
  check:'For a proposed change that needs approval, the workflow waits five minutes between checks. A rejection sends the incident to a person. On approval, a Step Functions Pass state records the outcome.',
  next:'I’d add a review deadline, test duplicate approvals and require a recovery check before a successful notification can go out.',
  repos:[['GitHub repository','ai-agent-on-aws'],['State machine','ai-agent-on-aws/blob/main/step-functions/incident-workflow.json'],['Triage code','ai-agent-on-aws/blob/main/lambda-functions/agent-triage/lambda_function.py']]
 },
 {
  name:'Blue-green releases on ECS',kind:'cloud',art:1,label:'Release engineering',icons:['ecs','fg'],
  problem:"Replacing every running task at once would leave no live fallback if the new release broke a customer journey.",
  summary:"I ran two versions on ECS Fargate and checked the new tasks before switching traffic.",
  result:"The previous version stayed ready to serve requests during the rollout. A rollback could redirect traffic without waiting for a rebuild.",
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
  problem:"The team needed recovery copies outside AWS without paying the same rate for every older backup.",
  summary:"I designed replication and lifecycle policies across Amazon S3 and Azure Blob Storage.",
  result:"The solution supported 99.9% availability and lowered backup costs by 35%.",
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
  problem:"A patient assistant needs to distinguish routine questions from requests that require a clinician.",
  summary:"I built a seven-agent Bedrock lab using synthetic patient records and a human review workflow.",
  result:"The lab demonstrates two paths. Routine questions get answers with citations. Clinical requests become tickets for human review.",
  lanes:[
   ['Routine question',['api','User question'],['agentcore','Route request'],['s3','Source content'],['verify','Verify citations']],
   ['Clinical escalation',['agentcore','Flag question'],['ddb','Create ticket'],['sfn','Route ticket'],['person','Human review']]
  ],
  decision:'A supervisor coordinates specialist agents for a fictional hospital. Routine answers must be grounded in approved documents. Clinical questions go to a human reviewer, and actions such as refill requests are staged for approval.',
  check:'The console and SDK walkthroughs cover the same design. The evaluation lab uses traces and test cases to check whether requests take the expected path. All records in this educational project are synthetic.',
  next:'I’d test two similar prompts side by side. A question about visiting hours should cite a source. A request for clinical guidance should produce an escalation ticket.',
  repos:[['GitHub repository','Riverside-careconnect-patient-assistant'],['Full architecture','Riverside-careconnect-patient-assistant/blob/main/images/full-architecture.png'],['Evaluation notebook','Riverside-careconnect-patient-assistant/blob/main/sdk/lab-07-observability-eval.ipynb']]
 },
 {
  name:'Blood bank on AWS',kind:'cloud',art:5,label:'Web application · Deployment lab',icons:['ec2','php','mysql'],
  problem:"I wanted to understand where a donor search could fail between a web form and a database.",
  summary:"I deployed a PHP and MySQL blood bank application on EC2 using project files stored in S3.",
  result:"The lab supports donor registration and blood-group searches. Its search handler shows how form inputs map to a database query.",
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

Object.assign(services,{"cf":["cloudformation","CloudFormation"],"rds":["rds","Amazon RDS"],"py":["python","Python"],"sql":["sqlite","SQLite"],"sm":["sagemaker","SageMaker AI"],"tf":["tensorflow","TensorFlow"],"jenkins":["jenkins","Jenkins"],"web":["html5","HTML"],"browser":["chrome","Browser"],"js":["javascript","JavaScript"],"vpc":["vpc","Amazon VPC"]});
projects.push(
{
 "flow": "alb",
 "kind": "cloud",
 "name": "Private EC2 behind an ALB",
 "label": "Networking · CloudFormation",
 "summary": "I used CloudFormation to place two Nginx servers in private subnets behind a public Application Load Balancer.",
 "problem": "How can people reach a website without giving the web servers public addresses?",
 "result": "The page displays the responding instance and Availability Zone, so a visitor can tell which target handled a request.",
 "lanes": [
  [
   "Web request",
   [
    "alb",
    "Public subnets"
   ],
   [
    "ec2",
    "Private targets"
   ],
   [
    "nginx",
    "Serve instance details"
   ]
  ],
  [
   "Provisioning",
   [
    "cf",
    "Stack template"
   ],
   [
    "vpc",
    "Four subnets"
   ],
   [
    "ec2",
    "Two web servers"
   ]
  ]
 ],
 "decision": "The load balancer accepts requests in the public subnets. The web tier sits in two private subnets with security groups that allow web traffic from the load balancer.",
 "check": "I’d compare target health with the response from Nginx and verify that the instance identifier changes across requests.",
 "next": "I’d add a test that takes one target out of service and checks whether the other still serves the page.",
 "repos": [
  [
   "Repository",
   "Hello-World"
  ],
  [
   "Templates",
   "Hello-World/tree/main/cloudformation"
  ]
 ]
},
{
 "flow": "agent",
 "kind": "ai",
 "name": "Bedrock AgentCore chatbot",
 "label": "AI agents · Notebook series",
 "summary": "I worked through building a chatbot with conversational memory, a gateway for tools and a Streamlit interface.",
 "problem": "A local chatbot needs a way to remember context, call tools and serve more than one user.",
 "result": "The notebooks cover a working path from a local agent to a hosted runtime, with separate exercises for monitoring and cleanup.",
 "lanes": [
  [
   "Tool request",
   [
    "py",
    "Streamlit interface"
   ],
   [
    "agentcore",
    "Runtime and gateway"
   ],
   [
    "lambda",
    "Run a tool"
   ]
  ],
  [
   "Conversation",
   [
    "agentcore",
    "Recall context"
   ],
   [
    "bedrock",
    "Generate reply"
   ],
   [
    "cw",
    "Inspect traces"
   ]
  ]
 ],
 "decision": "I separated the agent’s memory from its tools. A gateway exposes tools to the agent while the runtime handles requests from the interface.",
 "check": "I’d test two isolated conversations and compare traces for a successful tool call and a rejected one.",
 "next": "I’d measure tool selection accuracy using a small set of questions with known answers.",
 "repos": [
  [
   "Repository",
   "Bedrcok-agentcore"
  ],
  [
   "Memory lab",
   "Bedrcok-agentcore/blob/main/lab-02-agentcore-memory.ipynb"
  ]
 ]
},
{
 "flow": "langchain",
 "kind": "ai",
 "name": "RAG with Bedrock and LangChain",
 "label": "Generative AI · Three notebooks",
 "summary": "I explored three ways to answer questions using web pages, PDFs and a SQLite music store database.",
 "problem": "A question about a paragraph in a PDF needs a different lookup method from a question about total sales.",
 "result": "The three notebooks let readers compare semantic search on documents with database queries on the Chinook sample dataset.",
 "lanes": [
  [
   "Document path",
   [
    "py",
    "Load and split text"
   ],
   [
    "bedrock",
    "Titan embeddings"
   ],
   [
    "py",
    "NumPy similarity search"
   ]
  ],
  [
   "Database path",
   [
    "bedrock",
    "Draft a query"
   ],
   [
    "py",
    "LangChain SQL chain"
   ],
   [
    "sql",
    "Read Chinook records"
   ]
  ]
 ],
 "decision": "The document path retrieves matching chunks. The SQL path translates a business question into a query and turns the resulting rows into an answer.",
 "check": "I’d compare the retrieved text with the source paragraph and check numeric answers against a known SQL result.",
 "next": "I’d build regression tests for ambiguous questions, empty results and missing source passages.",
 "repos": [
  [
   "Repository",
   "Rag-with-Bedrock-Langchain"
  ],
  [
   "PDF notebook",
   "Rag-with-Bedrock-Langchain/blob/main/RAG_2_PDF_Project.ipynb"
  ],
  [
   "SQL notebook",
   "Rag-with-Bedrock-Langchain/blob/main/RAG_3_SQL_Project.ipynb"
  ]
 ]
},
{
 "flow": "rag",
 "kind": "ai",
 "name": "RAG with external APIs",
 "label": "Bedrock · Retrieval lab",
 "summary": "I combined document search with YouTube, Wikipedia and web search in a Bedrock notebook with a Gradio interface.",
 "problem": "A local document collection cannot answer every question, especially when a topic changes.",
 "result": "The lab brings local retrieval and external sources into one interface so the reader can compare the context behind an answer.",
 "lanes": [
  [
   "Document search",
   [
    "py",
    "Prepare documents"
   ],
   [
    "bedrock",
    "Create embeddings"
   ],
   [
    "py",
    "Search FAISS index"
   ]
  ],
  [
   "Answer generation",
   [
    "py",
    "Add API results"
   ],
   [
    "bedrock",
    "Generate answer"
   ],
   [
    "py",
    "Display in Gradio"
   ]
  ]
 ],
 "decision": "FAISS indexes embeddings for local retrieval. External tools supply additional context for questions that go beyond the indexed documents.",
 "check": "I’d ask the same question with external retrieval enabled and disabled and inspect the source text in each case.",
 "next": "I’d add a clear fallback for an unavailable API and show the source beside each answer.",
 "repos": [
  [
   "Repository",
   "rag"
  ],
  [
   "API notebook",
   "rag/blob/main/Building_an_End_to_End_RAG_System_with_API_Integration_on_AWS.ipynb"
  ]
 ]
},
{
 "flow": "tuning",
 "kind": "ai",
 "name": "Fashion-MNIST on SageMaker",
 "label": "Machine learning · TensorFlow",
 "summary": "I used SageMaker and TensorFlow to train, tune and deploy an image classifier for ten clothing categories.",
 "problem": "Training a model is one step. I also wanted to compare training runs and test predictions from a deployed endpoint.",
 "result": "The starter and full notebooks show the path from input images to predictions, with a confusion matrix to reveal categories the model mixes up.",
 "lanes": [
  [
   "Training",
   [
    "s3",
    "Training and test files"
   ],
   [
    "sm",
    "Tune training jobs"
   ],
   [
    "tf",
    "Train classifier"
   ]
  ],
  [
   "Inference",
   [
    "py",
    "Prepare test images"
   ],
   [
    "sm",
    "Call endpoint"
   ],
   [
    "py",
    "Compare predicted labels"
   ]
  ]
 ],
 "decision": "The training script is separate from the notebook. That makes it possible to change training settings while keeping the evaluation steps consistent.",
 "check": "I’d compare per-class errors for shirts and coats, then verify that a deployed prediction uses the same preprocessing as training.",
 "next": "I’d log accuracy alongside training cost and endpoint latency for each configuration.",
 "repos": [
  [
   "Repository",
   "Tuning-Deploying-Predicting-with-TensorFlow-on-SageMaker"
  ],
  [
   "Training notebook",
   "Tuning-Deploying-Predicting-with-TensorFlow-on-SageMaker/blob/main/Fashion_MNIST-SageMaker.ipynb"
  ]
 ]
},
{
 "flow": "jenkins",
 "kind": "cloud",
 "name": "Jenkins delivery pipeline",
 "label": "DevOps · Swiggy clone lab",
 "summary": "I used Jenkins, Docker and Terraform to explore a build and deployment pipeline for a food delivery application.",
 "problem": "How can a release pipeline catch code and dependency issues before starting a new container?",
 "result": "The Jenkinsfile documents the sequence from checkout and quality checks through image publishing, container replacement and a final listing of running containers.",
 "lanes": [
  [
   "Image delivery",
   [
    "jenkins",
    "Build and scan"
   ],
   [
    "docker",
    "Publish image"
   ],
   [
    "ec2",
    "Run container"
   ]
  ]
 ],
 "decision": "The pipeline includes SonarQube quality checks, dependency checks and Trivy scans. Terraform describes the EC2 host and its security group.",
 "check": "I’d verify the deployed image tag and test an application request. A running container alone doesn’t establish that the app is healthy.",
 "next": "I’d use immutable image tags and add a deployment health check before retiring the previous version.",
 "repos": [
  [
   "Jenkins pipeline",
   "Swiggy-clone/blob/main/jenkinsfile"
  ],
  [
   "Dockerfile",
   "Swiggy-clone/blob/main/Dockerfile"
  ]
 ]
},
{
 "flow": "tiers",
 "kind": "cloud",
 "name": "Three-tier AWS architecture",
 "label": "Infrastructure · Architecture design",
 "summary": "I designed separate web, application and database tiers using load balancing, EC2, Amazon RDS and a VPC.",
 "problem": "A public web application needs a route to its data without exposing the database directly to the internet.",
 "result": "The design gives each tier a separate network boundary and places the application and database behind the public entry point.",
 "lanes": [
  [
   "Request path",
   [
    "alb",
    "Web entry point"
   ],
   [
    "ec2",
    "Application logic"
   ],
   [
    "rds",
    "Database queries"
   ]
  ],
  [
   "Network layout",
   [
    "vpc",
    "Public and private subnets"
   ],
   [
    "ec2",
    "Application tier"
   ],
   [
    "rds",
    "Private data tier"
   ]
  ]
 ],
 "decision": "The load balancer distributes incoming requests. The application tier handles business logic, and RDS stores the data.",
 "check": "I’d verify that the application can connect to RDS and that the public entry point can only reach the intended application listener.",
 "next": "I’d turn the architecture into a reusable Terraform module and test failover across Availability Zones.",
 "repos": []
},
{
 "flow": "story",
 "kind": "web",
 "name": "StoryMotion Studio",
 "label": "Browser application · Creative tools",
 "summary": "I built a browser tool that turns a story into timed scenes and lets creators combine images, narration and music into a video.",
 "problem": "Moving a script, scene notes and audio between several tools makes it hard to keep the timeline in sync.",
 "result": "Creators can edit the storyboard, preview a sequence and export a WebM or MP4 video where supported, with rendering on their device.",
 "lanes": [
  [
   "Video workflow",
   [
    "web",
    "Edit scenes"
   ],
   [
    "js",
    "Arrange images and audio"
   ],
   [
    "browser",
    "Preview and export"
   ]
  ]
 ],
 "decision": "The editor stores timing and direction alongside each scene. The browser renders the video locally, with recording and export options depending on browser support.",
 "check": "I’d test whether narration stays aligned after reordering scenes and play the downloaded video in a second browser.",
 "next": "I’d add a pre-export check for missing images and audio that extends past the final scene.",
 "repos": [
  [
   "Repository",
   "storymotion-studio"
  ],
  [
   "Browser tests",
   "storymotion-studio/tree/main/e2e"
  ]
 ]
},
{
 "flow": "portfolio",
 "kind": "web",
 "name": "Cloud engineering portfolio",
 "label": "Web development · GitHub Pages",
 "summary": "I brought my projects, architecture diagrams, incident simulations and technical writing together on a static site.",
 "problem": "A list of tools tells a recruiter very little about how I make decisions when a service fails.",
 "result": "Readers can follow an architecture, try two decisions in an incident and open the project that illustrates the same problem.",
 "lanes": [
  [
   "Publishing",
   [
    "gh",
    "Commit site files"
   ],
   [
    "actions",
    "Build and deploy Pages"
   ],
   [
    "web",
    "Serve static content"
   ]
  ],
  [
   "Incident simulation",
   [
    "browser",
    "Choose a case"
   ],
   [
    "js",
    "Evaluate both decisions"
   ],
   [
    "web",
    "Show feedback"
   ]
  ]
 ],
 "decision": "The project summaries and links are in HTML. JavaScript adds filters, project details and incident simulations. The browser keeps track of completed scenarios locally.",
 "check": "I check the site at phone, tablet and desktop widths, verify links and test the still images for visitors who prefer reduced motion.",
 "next": "I’d add an automated check for broken links when a project is published.",
 "repos": [
  [
   "Repository",
   "mehtasumti.github.io"
  ]
 ]
}
);
