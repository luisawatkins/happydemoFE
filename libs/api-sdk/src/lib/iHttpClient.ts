import { ServiceException } from './serviceException';
import { ClientRequestExecutionParams } from './types';

/**
 * @author <Omkar Gaikwad>
 * @description HTTP Client Specification
 * 
 */
export interface IHttpClient {

    /**
     * This method executes service operation through http call
     *
     * @author Omkar Gaikwad
     * @since Jun 2024
     * @param clientHttpRequest {@link ClientRequestExecutionParams}
     * @return {@link Output}
     * @throws ServiceException {@link ServiceException}
     */
    execute<Input, Output>(clientHttpRequest: ClientRequestExecutionParams<Input>): Promise<Output>;

}
