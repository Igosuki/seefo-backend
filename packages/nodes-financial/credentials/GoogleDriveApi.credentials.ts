import {
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class GoogleDriveApi implements ICredentialType {
  name = 'googleDriveFinancialApi';
  displayName = 'Google Drive API (Financial)';
  documentationUrl = 'https://developers.google.com/drive/api/v3/about-auth';
  properties: INodeProperties[] = [
    {
      displayName: 'Service Account Email',
      name: 'email',
      type: 'string',
      default: '',
      description: 'The Google Service Account email',
      required: true,
    },
    {
      displayName: 'Private Key',
      name: 'privateKey',
      type: 'string',
      typeOptions: {
        password: true,
        rows: 10,
      },
      default: '',
      description: 'The Google Service Account private key',
      required: true,
    },
    {
      displayName: 'Impersonate Email',
      name: 'impersonateEmail',
      type: 'string',
      default: '',
      description: 'The email address of the user to impersonate',
      required: false,
    },
  ];
}