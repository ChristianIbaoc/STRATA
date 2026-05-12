Author: Christian Gabriel Ibaoc
Written: May 11-12, 2026

Hello! Thank you for the opportunity to complete this activity for your review!

Setup: simply run "npm install" or "npm i"
create an .env in /backend with the following variables:

AZURE_OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_DEPLOYMENT=
AZURE_OPENAI_DEPLOYMENT2=
AZURE_OPENAI_API_VERSION=

After initializing this, run "npm run full" in the terminal.

I used Azure's OpenAI deployments for this activity. 
Specifically, I used two GPT-5-nano/GPT-5-mini/GPT-5 models. 
I changed models throughout development to test processing speed while balancing cost.
I settled for the GPT-5 Models.

The idea was to parallelize and use two different models for cost efficiency, (i.e. use a cheaper model for the classification than for the steps or vice-versa).
I also wanted to implement a simple loading animation.
Unfortunately I did not have enough time to implement this. I am currently working a full-time job so if you are reading this and that is unacceptable, I understand.

Nevertheless, thank you for the oppurtunity!
