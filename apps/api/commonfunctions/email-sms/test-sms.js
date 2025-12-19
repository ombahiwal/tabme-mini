const { SNSClient, PublishCommand, SetSMSAttributesCommand } = require('@aws-sdk/client-sns');

const sns = new SNSClient({
  region: process.env.AWS_REGION || 'eu-central-1',
  credentials:
    process.env.AWS_AKI && process.env.AWS_SAK
      ? {
          accessKeyId: process.env.AWS_AKI,
          secretAccessKey: process.env.AWS_SAK
        }
      : undefined
});

const params = {
  Message: 'H Server 4!',
  MessageStructure: 'string',
  PhoneNumber: '+919373130909'
};

async function run() {
  try {
    await sns.send(new SetSMSAttributesCommand({ attributes: { DefaultSMSType: 'Transactional' } }));
    const result = await sns.send(new PublishCommand(params));
    console.log(result);
  } catch (err) {
    console.error('SMS test failed', err);
  }
}

run();