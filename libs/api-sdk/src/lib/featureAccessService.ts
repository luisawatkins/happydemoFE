import { DefaultHttpClient } from './defaultHttpClient';
import { IHttpClient } from './iHttpClient';
import { AssertUtils } from './util/assertUtil';

export class FeatureAccessService {
  private iHttpClient: IHttpClient;
  private accessToken: any;

  constructor(apiServerUrl: string, accessToken: string) {
    this.iHttpClient = new DefaultHttpClient({
      apiServerUrl,
      accessToken,
    });
    this.accessToken = accessToken;
  }

  public async getFeatureAccess(): Promise<any> {
    const response = await this.iHttpClient.execute<any, any>({
      method: 'get',
      uri: `user/active/feature-list`,
    });
    return response;
  }
}
