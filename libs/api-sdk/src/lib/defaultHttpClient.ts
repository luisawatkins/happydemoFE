import { IHttpClient } from './iHttpClient';
import { ApiResponse, ClientRequestExecutionParams, SdkConfiguration } from './types';
import axios, { AxiosError } from 'axios';
import { ServiceException } from './serviceException';
import { AssertUtils } from './util/assertUtil';

/**
 * @author <Ashok D.>
 * @description Default HTTP Client
 */
export class DefaultHttpClient implements IHttpClient {
    private sdkConfiguration: SdkConfiguration;

    constructor(sdkConfiguration: SdkConfiguration) {
        AssertUtils.notNull(sdkConfiguration, 'SdkConfiguration must not be null');
        this.sdkConfiguration = sdkConfiguration;
    }

    public async execute<Input, Output>(clientHttpRequest: ClientRequestExecutionParams<Input>): Promise<Output> {
        AssertUtils.notNull(clientHttpRequest, 'ClientHttpRequest must not be null');
        AssertUtils.notBlank(clientHttpRequest.uri, 'API URI must not null or empty');
        AssertUtils.notBlank(clientHttpRequest.method, 'Method must not null or empty');

        const serviceOperationUrl = `${this.sdkConfiguration.apiServerUrl}${encodeURI(clientHttpRequest.uri)}`;
        try {
            const httpRequest = {
                data: clientHttpRequest.input,
                method: clientHttpRequest.method,
                url: serviceOperationUrl,
                timeout: clientHttpRequest.timeout,
                onUploadProgress: clientHttpRequest.onUploadProgress,
                headers: {} as any,
                maxRate: 2,
            };

            if (serviceOperationUrl.includes('/secure') && this.sdkConfiguration.accessToken) {
                const accessToken = await this.sdkConfiguration.accessToken;
                httpRequest.headers['authorization'] = `Bearer ${accessToken}`;
            }

            const httpResponse = await axios.request<ApiResponse<Output>>(httpRequest);
            return httpResponse.data as unknown as Output;

        } catch (error) {
            if (error instanceof AxiosError && error.response) {
                const apiResponse: ApiResponse<Output> = error.response.data.message;
                throw new ServiceException(apiResponse || 'Unknown error', error.response.status);
            } else {
                throw error;
            }
        }
    }


}
