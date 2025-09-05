import { DefaultHttpClient } from './defaultHttpClient';
import { IHttpClient } from './iHttpClient';
import { ClientRequestExecutionParams } from './types';
import {
  AddDemoToShowcaseReq,
  AddroleReq,
  CreateFolderReq,
  CreateShowCaseReq,
  CreateUserReq,
  CreateWorkSpaceReq,
  deleteDemoReq,
  DeleteImageReq,
  DeleteBlurReq,
  DuplicateImageReq,
  GeneralSettings,
  GetBrandingReq,
  InviteUserReq,
  MakeWorkspaceReq,
  MoveDemoFolderReq,
  MoveDemoInFolderReq,
  MoveShowcaseReq,
  ReplaceDemoStepImageReq,
  UpdateCustomizationReq,
  UpdateDefaultcta,
  UpdateDemoReq,
  UpdateDemoStepHotspotReq,
  UpdateDemoTitle,
  UpdatefoldernameReq,
  UpdateProfile,
  UpdateShowcase,
  SubscriptionHistory,
  DeleteProfile,
  MoveDemoOutFolderReq,
  FolderApiResponse,
  FolderListParams
} from './types';
import { AssertUtils } from './util/assertUtil';

/**
 * @author <Omkar Gaikwad>
 * @description Account Service Client Specification
 *
 */
export class AccountService {
  private readonly iHttpClient: IHttpClient;

  private buildQueryString(params: Record<string, any>): string {
    if (!params) return '';
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  private executeRequest<T = any, R = any>(params: ClientRequestExecutionParams<T>): Promise<R> {
    return this.iHttpClient.execute(params);
  }

  constructor(apiServerUrl: string, accessToken: string) {
    this.iHttpClient = new DefaultHttpClient({
      apiServerUrl,
      accessToken,
    });
  }

  public async createuser(UpdateUserReq: CreateUserReq): Promise<any> {
    AssertUtils.notNull(UpdateUserReq, 'ResetAccountReq must not be null');
    const params: ClientRequestExecutionParams<CreateUserReq> = {
      input: UpdateUserReq,
      method: 'post',
      uri: 'createuser'
    };
    return this.executeRequest(params);
  }

  public async getuserDetails(page: number = 1, limit: number = 10): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspaces`
    };
    return this.executeRequest(params);
  }

  public async getSubscriptionHistory(id: string, page: number = 1, limit: number = 2): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `/user/payments?page=${page}&limit=${limit}`
    };
    return this.executeRequest(params);
  }

  public async getInvoiceDownloadDetails(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `/stripe/invoices/${id}/pdf`
    };
    return this.executeRequest(params);
  }

  public async createWorkSpace(UpdateUserReq: CreateWorkSpaceReq): Promise<any> {
    AssertUtils.notNull(UpdateUserReq, 'ResetAccountReq must not be null');
    const params: ClientRequestExecutionParams<CreateWorkSpaceReq> = {
      input: UpdateUserReq,
      method: 'post',
      uri: 'user/workspaces'
    };
    return this.executeRequest(params);
  }

  public async inviteUser(UpdateUserReq: InviteUserReq): Promise<any> {
    AssertUtils.notNull(UpdateUserReq, 'InviteUserReq must not be null');
    const params: ClientRequestExecutionParams<InviteUserReq> = {
      input: UpdateUserReq,
      method: 'post',
      uri: 'workspace/invite'
    };
    return this.executeRequest(params);
  }

  public async makeWorkspaceDefault(UpdateUserReq: MakeWorkspaceReq): Promise<any> {
    AssertUtils.notNull(UpdateUserReq, 'InviteUserReq must not be null');
    const params: ClientRequestExecutionParams<MakeWorkspaceReq> = {
      input: UpdateUserReq,
      method: 'put',
      uri: 'user/workspaces/default'
    };
    return this.executeRequest(params);
  }

  public async getDemoList(id: any, page: number = 1, limit: number = 5): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/all`
    };
    return this.executeRequest(params);
  }

  public async getfolderList(id: any, params: FolderListParams = {}): Promise<FolderApiResponse> {
    const { page = 1, limit = 10, search, startDate, endDate } = params;
    const queryString = this.buildQueryString({ page, limit, search, startDate, endDate });
    
    const requestParams: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folder/${id}/all${queryString}`
    };
    return this.executeRequest(requestParams);
  }

  public async getDemoList1(id: string, page: number, limit: number, search: string, startDate?: string, endDate?: string): Promise<any> {
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      ...(search ? { search } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
    });

    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/all?${queryParams.toString()}`
    };
    return this.executeRequest(params);
  }

  public async getSharedFolderList(id: any, params: FolderListParams = {}): Promise<FolderApiResponse> {
    const { page = 1, limit = 10, search, startDate, endDate } = params;
    const queryString = this.buildQueryString({ page, limit, search, startDate, endDate });
    
    const requestParams: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folder/${id}/shared${queryString}`
    };
    return this.executeRequest(requestParams);
  }

  public async getSharedDemoList(id: any, page: number = 1, limit: number = 5): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/shared`
    };
    return this.executeRequest(params);
  }

  public async getSharedDemoList1(id: string, page: number, limit: number, search: string, startDate?: string, endDate?: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/shared?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}&startDate=${startDate}&endDate=${endDate}`
    };
    return this.executeRequest(params);
  }

  public async getPersonalFolderList(id: any, params: FolderListParams = {}): Promise<FolderApiResponse> {
    const { page = 1, limit = 10, search, startDate, endDate } = params;
    const queryString = this.buildQueryString({ page, limit, search, startDate, endDate });
    
    const requestParams: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folder/${id}/personal${queryString}`
    };
    return this.executeRequest(requestParams);
  }

  public async getPersonalDemoList(id: any, page: number = 1, limit: number = 5): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/personal`
    };
    return this.executeRequest(params);
  }

  public async getPersonalDemoList1(id: string, page: number, limit: number, search: string, startDate?: string, endDate?: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/${id}/personal?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}&startDate=${startDate}&endDate=${endDate}`
    };
    return this.executeRequest(params);
  }

  public async getfolderGrid(id: any, params: FolderListParams = {}): Promise<FolderApiResponse> {
    const { page = 1, limit = 10, search, startDate, endDate } = params;
    const queryString = this.buildQueryString({ page, limit, search, startDate, endDate });
    
    const requestParams: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folder/${id}${queryString}`
    };
    return this.executeRequest(requestParams);
  }

  public async createFolder(CreateFolderReq: CreateFolderReq): Promise<any> {
    AssertUtils.notNull(CreateFolderReq, 'CreateFolderReq must not be null');
    const params: ClientRequestExecutionParams<CreateFolderReq> = {
      input: CreateFolderReq,
      method: 'post',
      uri: 'user/workspace/folder'
    };
    return this.executeRequest(params);
  }

  public async getDemoStep(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/step?id=${id}`
    };
    return this.executeRequest(params);
  }

  public async deleteDemo(deleteDemoReq: deleteDemoReq): Promise<any> {
    AssertUtils.notNull(deleteDemoReq, 'deleteDemoReq must not be null');
    const params: ClientRequestExecutionParams<deleteDemoReq> = {
      input: deleteDemoReq,
      method: 'delete',
      uri: 'user/workspace/demo'
    };
    return this.executeRequest(params);
  }

  public async updateFolderName(UpdatefoldernameReq: UpdatefoldernameReq, id: any): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdatefoldernameReq must not be null');
    const params: ClientRequestExecutionParams<UpdatefoldernameReq> = {
      input: UpdatefoldernameReq,
      method: 'put',
      uri: `user/workspace/folder?id=${id}`
    };
    return this.executeRequest(params);
  }

  public async getFolderDetails(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folderDemos?folder_id=${id}`
    };
    return this.executeRequest(params);
  }

  public async updateDemoNameCatagary(UpdatefoldernameReq: UpdateDemoReq, id: any): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdatefoldernameReq must not be null');
    const params: ClientRequestExecutionParams<UpdateDemoReq> = {
      input: UpdatefoldernameReq,
      method: 'put',
      uri: `user/workspace/demo/${id}`
    };
    return this.executeRequest(params);
  }

  public async updateProfile(UpdatefoldernameReq: UpdateProfile | FormData): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdatefoldernameReq must not be null');
    const params: ClientRequestExecutionParams<UpdateProfile | FormData> = {
      input: UpdatefoldernameReq,
      method: 'put',
      uri: `user/update`
    };
    return this.executeRequest(params);
  }

  public async deleteProfile(DeleteProfile: DeleteProfile): Promise<{ message: string }> {
    const params: ClientRequestExecutionParams<DeleteProfile> = {
      method: 'delete',
      uri: `profile/delete`,
      input: DeleteProfile
    };
    return this.executeRequest(params);
  }

  public async moveDemo(UpdatefoldernameReq: MoveDemoFolderReq): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdatefoldernameReq must not be null');
    const params: ClientRequestExecutionParams<MoveDemoFolderReq> = {
      input: UpdatefoldernameReq,
      method: 'post',
      uri: `user/workspace/folderDemo`
    };
    return this.executeRequest(params);
  }

  public async moveFolder(UpdatefoldernameReq: UpdatefoldernameReq, id: any): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdatefoldernameReq must not be null');
    const params: ClientRequestExecutionParams<UpdatefoldernameReq> = {
      input: UpdatefoldernameReq,
      method: 'put',
      uri: `user/workspace/folder/category?id=${id}`
    };
    return this.executeRequest(params);
  }

  public async getFolderDemoDetails(id: any, categoryType: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/folderDemoDetails/${id}?categoryType=${categoryType}`
    };
    return this.executeRequest(params);
  }

  public async getInviteMemberDetails(workspaceId: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/invite/${workspaceId}`
    };
    return this.executeRequest(params);
  }

  public async duplicateDemo(demoID: string): Promise<any> {
    const params: ClientRequestExecutionParams<void> = {
      method: 'post',
      uri: `user/workspace/demo/duplicate?id=${demoID}`
    };
    return this.executeRequest(params);
  }

  public async deleteFolder(demoID: string): Promise<any> {
    const params: ClientRequestExecutionParams<void> = {
      method: 'delete',
      uri: `user/workspace/folder?id=${demoID}`
    };
    return this.executeRequest(params);
  }

  public async getDemoByStep(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/step/${id}`
    };
    return this.executeRequest(params);
  }

  public async getAllShowCase(id: any, page: number = 1, limit: number = 5): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/showcases/${id}?page=${page}&limit=${limit}`
    };
    return this.executeRequest(params);
  }

  public async createShowCase(UpdatefoldernameReq: CreateShowCaseReq): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'CreateShowCaseReq must not be null');
    const params: ClientRequestExecutionParams<CreateShowCaseReq> = {
      input: UpdatefoldernameReq,
      method: 'post',
      uri: `user/workspace/showcases`
    };
    return this.executeRequest(params);
  }

  public async moveDemoInFolder(MoveDemoInFolderReq: MoveDemoInFolderReq): Promise<any> {
    AssertUtils.notNull(MoveDemoInFolderReq, 'MoveDemoInFolderReq must not be null');
    const params: ClientRequestExecutionParams<MoveDemoInFolderReq> = {
      input: MoveDemoInFolderReq,
      method: 'post',
      uri: `user/workspace/folderDemo`
    };
    return this.executeRequest(params);
  }

  public async moveDemoDefaultToFolder(MoveDemoDefaultToFolderReq: MoveDemoInFolderReq): Promise<any> {
    AssertUtils.notNull(MoveDemoDefaultToFolderReq, 'MoveDemoDefaultToFolderReq must not be null');
    const params: ClientRequestExecutionParams<MoveDemoInFolderReq> = {
      input: MoveDemoDefaultToFolderReq,
      method: 'post',
      uri: `user/workspace/moveDemoInFolder`
    };
    return this.executeRequest(params);
  }

  public async moveDemoOutFolder(moveDemoOutOfFolder: MoveDemoOutFolderReq): Promise<any> {
    AssertUtils.notNull(moveDemoOutOfFolder, 'MoveDemoOutFolderReq must not be null');
    const params: ClientRequestExecutionParams<MoveDemoOutFolderReq> = {
      input: moveDemoOutOfFolder,
      method: 'post',
      uri: `user/workspace/movedemo`
    };
    return this.executeRequest(params);
  }

  public async deleteShowcase(demoID: string): Promise<any> {
    const params: ClientRequestExecutionParams<void> = {
      method: 'delete',
      uri: `user/workspace/showcase/${demoID}`
    };
    return this.executeRequest(params);
  }

  public async renameShowcase(UpdatefoldernameReq: UpdateShowcase, id: any): Promise<any> {
    AssertUtils.notNull(UpdatefoldernameReq, 'UpdateShowcase must not be null');
    const params: ClientRequestExecutionParams<UpdateShowcase> = {
      input: UpdatefoldernameReq,
      method: 'put',
      uri: `user/workspace/showcase/${id}`
    };
    return this.executeRequest(params);
  }

  public async moveShowcase(MoveShowcaseReq: MoveShowcaseReq, id: any): Promise<any> {
    AssertUtils.notNull(MoveShowcaseReq, 'MoveShowcaseReq must not be null');
    const params: ClientRequestExecutionParams<MoveShowcaseReq> = {
      input: MoveShowcaseReq,
      method: 'put',
      uri: `user/workspace/showcase/category/${id}`
    };
    return this.executeRequest(params);
  }

  public async getSharedDemoByStep(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `https://apidev.happydemo.io/${id}`
    };
    return this.executeRequest(params);
  }

  public async getDefaultCTA(): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `defaultcta`
    };
    return this.executeRequest(params);
  }

  public async getDefaultHotspot(workSpaceId: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/defaulthotspot/${workSpaceId}`
    };
    return this.executeRequest(params);
  }

  public async updateDefaultHotspot(UpdateCustomizationReq: UpdateCustomizationReq, workSpaceId: string): Promise<any> {
    AssertUtils.notNull(UpdateCustomizationReq, 'UpdateCustomizationReq must not be null');
    const params: ClientRequestExecutionParams<UpdateCustomizationReq> = {
      input: UpdateCustomizationReq,
      method: 'put',
      uri: `user/workspace/defaulthotspot/${workSpaceId}`
    };
    return this.executeRequest(params);
  }

  public async updateDemoStepHotspot(UpdateCustomizationReq: UpdateDemoStepHotspotReq, demoId: string): Promise<any> {
    AssertUtils.notNull(UpdateCustomizationReq, 'UpdateCustomizationReq must not be null');
    const params: ClientRequestExecutionParams<UpdateDemoStepHotspotReq> = {
      input: UpdateCustomizationReq,
      method: 'put',
      uri: `user/demo/updatehotspot/${demoId}`
    };
    return this.executeRequest(params);
  }

  public async updateDefaultCTA(UpdateCustomizationReq: UpdateDefaultcta): Promise<any> {
    AssertUtils.notNull(UpdateCustomizationReq, 'UpdateCustomizationReq must not be null');
    const params: ClientRequestExecutionParams<UpdateDefaultcta> = {
      input: UpdateCustomizationReq,
      method: 'put',
      uri: `defaultcta`
    };
    return this.executeRequest(params);
  }

  public async getBranding(workspaceId: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/custom/${workspaceId}`
    };
    return this.executeRequest(params);
  }

  public async updateBranding(UpdateCustomizationReq: GetBrandingReq, workspaceId: any): Promise<any> {
    AssertUtils.notNull(UpdateCustomizationReq, 'UpdateCustomizationReq must not be null');
    const params: ClientRequestExecutionParams<GetBrandingReq> = {
      input: UpdateCustomizationReq,
      method: 'put',
      uri: `user/custom/${workspaceId}`
    };
    return this.executeRequest(params);
  }

  public async getGeneralSettings(): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `settings`
    };
    return this.executeRequest(params);
  }

  public async updateGeneralSettings(UpdateCustomizationReq: GeneralSettings): Promise<any> {
    AssertUtils.notNull(UpdateCustomizationReq, 'UpdateCustomizationReq must not be null');
    const params: ClientRequestExecutionParams<GeneralSettings> = {
      input: UpdateCustomizationReq,
      method: 'put',
      uri: `settings`
    };
    return this.executeRequest(params);
  }

  public async duplicateImage(DuplicateImageReq: DuplicateImageReq): Promise<any> {
    AssertUtils.notNull(DuplicateImageReq, 'DuplicateImageReq must not be null');
    const params: ClientRequestExecutionParams<DuplicateImageReq> = {
      input: DuplicateImageReq,
      method: 'post',
      uri: `user/demo/update-steps`
    };
    return this.executeRequest(params);
  }

  public async deleteImage(DeleteImageReq: DeleteImageReq): Promise<any> {
    AssertUtils.notNull(DeleteImageReq, 'DeleteImageReq must not be null');
    const params: ClientRequestExecutionParams<DeleteImageReq> = {
      input: DeleteImageReq,
      method: 'delete',
      uri: `user/workspace/demo/step`
    };
    return this.executeRequest(params);
  }

  public async deleteBlur(stepId: string, deleteBlurReq: DeleteBlurReq): Promise<any> {
    AssertUtils.notNull(deleteBlurReq, 'DeleteBlurReq must not be null');
    const params: ClientRequestExecutionParams<DeleteBlurReq> = {
      input: deleteBlurReq,
      method: 'delete',
      uri: `user/workspace/demo/blur/${stepId}`
    };
    return this.executeRequest(params);
  }

  public async replaceDemoStepImage(ReplaceDemoStepImageReq: ReplaceDemoStepImageReq): Promise<any> {
    AssertUtils.notNull(ReplaceDemoStepImageReq, 'ReplaceDemoStepImageReq must not be null');
    const params: ClientRequestExecutionParams<ReplaceDemoStepImageReq> = {
      input: ReplaceDemoStepImageReq,
      method: 'put',
      uri: `user/demo/update-step`
    };
    return this.executeRequest(params);
  }

  public async getImportHappyDemo(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/demo/step/import/${id}`
    };
    return this.executeRequest(params);
  }

  public async GetshowcaseDetails(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/showcase/${id}`
    };
    return this.executeRequest(params);
  }

  public async GetAllDemoDetails(id: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/workspace/showcase/demos/${id}`
    };
    return this.executeRequest(params);
  }

  public async addDemoToShowcase(AddDemoToShowcaseReq: AddDemoToShowcaseReq, id: any): Promise<any> {
    AssertUtils.notNull(AddDemoToShowcaseReq, 'AddDemoToShowcaseReq must not be null');
    const params: ClientRequestExecutionParams<AddDemoToShowcaseReq> = {
      input: AddDemoToShowcaseReq,
      method: 'put',
      uri: `user/workspace/showcase/demos/${id}`
    };
    return this.executeRequest(params);
  }

  public async deleteShowcaseDemo(id: any, showcaseId: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'delete',
      uri: `user/workspace/showcase/${showcaseId}/demo/${id}`
    };
    return this.executeRequest(params);
  }

  public async roleReq(AddDemoToShowcaseReq: AddroleReq): Promise<any> {
    AssertUtils.notNull(AddDemoToShowcaseReq, 'AddroleReq must not be null');
    const params: ClientRequestExecutionParams<AddroleReq> = {
      input: AddDemoToShowcaseReq,
      method: 'post',
      uri: `user/role`
    };
    return this.executeRequest(params);
  }

  public async chapterUpdate(AddDemoToShowcaseReq: UpdateDemoTitle, id: any): Promise<any> {
    AssertUtils.notNull(AddDemoToShowcaseReq, 'UpdateDemoTitle must not be null');
    const params: ClientRequestExecutionParams<UpdateDemoTitle> = {
      input: AddDemoToShowcaseReq,
      method: 'put',
      uri: `user/workspace/demo/edit/${id}`
    };
    return this.executeRequest(params);
  }

  public async getAnalytics(workspaceId: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `analytics/demo/views/${workspaceId}`
    };
    return this.executeRequest(params);
  }

  public async getDemoAnalytics(demoId: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `analytics/data/demo/${demoId}`
    };
    return this.executeRequest(params);
  }

  public async getAnalyticsTableData(workspaceId: any, page: number = 1, pageSize: number = 5): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `analytics/data/${workspaceId}?page=${page}&pageSize=${pageSize}`
    };
    return this.executeRequest(params);
  }

  public async getGraphData(id: string, startDate: string, endDate: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `graph/${id}?startDate=${startDate}&endDate=${endDate}`
    };
    return this.executeRequest(params);
  }

  public async sendInvite(invitationId: string, token: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'post',
      uri: `auth/accept-invitation`,
      input: {
        invitationId,
        token
      }
    };
    return this.executeRequest(params);
  }

  public async getUserData(id: string): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'get',
      uri: `user/get-user-data`
    };
    return this.executeRequest(params);
  }

  public async updateUserData(userMetaData: any): Promise<any> {
    const params: ClientRequestExecutionParams<any> = {
      method: 'post',
      uri: `user/manage/update-user-data`,
      input: {
        userMetaData
      }
    };
    return this.executeRequest(params);
  }
}