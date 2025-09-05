/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * @author <Omkar Gaikwad>
 * @description types
 * 
 */

import { AxiosProgressEvent } from 'axios';

export interface ClientRequestExecutionParams<Input> {
  input?: Input;
  errorResponseHandler?: HttpErrorHandler;
  uri: string;
  method: 'get' | 'post' | 'delete' | 'put';
  onUploadProgress?: (progressEvent: AxiosProgressEvent) => void;
  timeout?: number;
  headers?: Record<string, string>;

}

export interface ErrorDetails {
  message?: string;
  code?: string;
  service?: string;
  details?: { [key: string]: string };
}

export interface HttpErrorHandler {
  handle(errorDetails: ErrorDetails, statusCode: number): Promise<void>;
}

export interface SdkConfiguration {
  apiServerUrl: string;
  accessToken?: string;
}

export interface ApiResponse<Data> {
  data: Data;
  success: boolean;
  error: ErrorDetails;
}

export interface Notification {
  type: 'error' | 'success' | 'warn' | 'info';
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateUserReq {
  sub: string,
  email: string,
  first_name?: string,
  last_name?: string,
  phone?: string,
  status?: string,
  created_by?: string,
  updated_by?: string
}


export interface CreateWorkSpaceReq {
  name: string,
  plan_to_use: any,
  industry: string,
  hear_about_us: string,
  people_in_team: any,
  using_crm: boolean
}

export interface InviteUserReq {
  workspace_id: any,
  email: any;
  name: any;
}

export interface MakeWorkspaceReq {
  workspace_id: string;
}

export interface CreateFolderReq {
  workspace_id: string;
  folder_name: string;
  category: string;
}

export interface GetShowcaseReq {
  workspace_id: string
}

export interface deleteDemoReq {
  id: string
}

export interface UpdatefoldernameReq {
  folder_name?: string;
  category?: string;
}

export interface UpdateDemoReq {
  title: string;
  category: string;
  demoId?: string;
}

export interface UpdateProfile {
  file?: File | null;
  phone: string;
  full_name: string;
  formData?: FormData; // New optional property for FormData
}

export interface DeleteProfile {
  message: string;
}

export interface MoveDemoFolderReq {
  demoId: any;
  folderId: any;
}

export interface Coordinate {
  x: number,
  y: number
}

export interface DemoSteps {
  stepNumber: number;
  elementHtml: string;
  element_content: string;
  screen_width: number;
  screen_height: number;
  mediaType: string;
  signedUrl: string;
  media_url: string;
  stepId: string;
  y_coordinate: number;
  x_coordinate: number;
  backgroundColor: any;
  textColor: any;
  textAlignment: any;
  buttonBackgroundColor: any;
  buttonTextColor: any;
}

export interface CreateShowCaseReq {
  name: string;
  workspace_id: string;
}

export interface MoveDemoInFolderReq {
  demoId: any;
  folderId: any;
  selectedFolderId?: string,
  demoCategoryType?: string;
}
export interface MoveDemoOutFolderReq {
  demoId: any;
  folderId: any;
  title: string;
  demo_category_type: string;
  category: string
}

export interface UpdateShowcase {
  name: string
}

export interface MoveShowcaseReq {
  category: string
}


export interface UpdateCustomizationReq {
  showNavigation: boolean;
  showText: boolean;
  hotspotTransparency: number;
  backgroundColor: string;
  textColor: string;
}

export interface UpdateDemoStepHotspotReq {
  showNavigation: boolean;
  showText: boolean;
  hotspotTransparency: number;
  background_color: string;
  text_color: string;
}

export interface UpdateDefaultcta {
  enableCallToAction: boolean;
  theme: string;
  heading: string;
  description: string;
  buttonText: string;
  backgroundColor: any;
  textColor: any
}

export interface GetBrandingReq {
  watermark?: any;
  file?: any;
  button_text?: any;
  link?: any;
  background_color?: any;
  text_color?: any;
  watermark_logo?: any;
  watermark_text?: any;
  watermark_link?: any;
  favicon_logo?: any;
  favicon_title?: any;
  cta_title?: any;
  cta_description?: any;
  cta_logo?: any;
  cta_button_text?: any;
  cta_button_link?: any;
  cta_button_background_colour?: any;
  cta_button_text_color?: any;
}

export interface CustomizationResponse {
  id: string;
  workspace_id: string;
  watermark: boolean;
  logo: string;
  logo_url: string;
  button_text: string;
  link: string;
  background_color: {
    r: string;
    g: string;
    b: string;
    a: string;
  };
  text_color: {
    r: string;
    g: string;
    b: string;
    a: string;
  };
  watermark_logo: string;
  watermark_logo_url: string;
  watermark_text: string;
  watermark_link: string;
  favicon_logo: string;
  favicon_logo_url: string;
  favicon_title: string;
  cta_title: string;
  cta_description: string;
  cta_logo: string;
  cta_logo_url: string;
  cta_button_text: string;
  cta_button_link: string;
  cta_button_background_colour: string;
  cta_button_text_color: string;
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
}


export interface GeneralSettings {
  BrowserBar: boolean;
  DarkModeBrowserBar: boolean;
  ProgressBar: boolean;
}

export interface DuplicateImageReq {
  step_id: string;
  demo_id: string;
  new_step_number: number;
}

export interface DeleteImageReq {
  step_id: string;
  demo_id: string;
}

export interface ReplaceDemoStepImageReq {
  step_id: string;
  demo_id: string;
  file: any;
}

export interface AddDemoToShowcaseReq {
  demo_ids: any;
}

export interface AddroleReq {
  role: any;
  status: any
}

export interface UpdateDemoTitle {
  title?: any;
  sub_title?: any;
  theme?: any;
  type?: any;
  link_btn_type?: any;
  link_animation?: any;
  link_btn_text?: any;
  link_btn_background_color?: any;
  link_btn_text_color?: any;
  thumbnail_url?: any;
  is_business_email?: any;
  is_email_skip?: any;
  email_btn_text?: any;
  email_btn_background_color?: any;
  email_btn_text_color?: any;
  password?: any;
  password_btn_background_color?: any;
  password_btn_text_color?: any;
  embed_url?: any;
}

export interface SubscriptionHistory {
  id: any,
  user_id: any,
  workspace_id: any,
  stripe_subscription_id: any,
  plan: string,
  status: string,
  current_period_start: string,
  current_period_end: string,
  trial_end: null,
  is_deleted: false,
  created_at: string,
  updated_at: string
}

export interface DeleteBlurReq {
  demoId: string;
  blurRegions: {
    id: string;
  }[];
}

export interface FolderItem {
  id: string;
  workspace_id: string;
  folder_name: string;
  category: 'PERSONAL' | 'SHARED_WORKSPACE';
  is_deleted: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  demo_count: number;
}

export interface PaginationInfo {
  total_count: number;
  current_page: number;
  total_pages: number;
  per_page: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface FilterInfo {
  search: string | null;
  start_date: string | null;
  end_date: string | null;
}

export interface FolderData {
  folders: FolderItem[];
  pagination: PaginationInfo;
  filters: FilterInfo;
}

export interface FolderApiResponse {
  data: FolderData;
  message: string;
  success: boolean;
}

export interface FolderListParams {
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}