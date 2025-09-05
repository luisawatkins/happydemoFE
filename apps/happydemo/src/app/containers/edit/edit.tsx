import {
  Button,
  Card,
  Checkbox,
  Col,
  ColorPicker,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Div,
  H3,
  H4,
  H5,
  H6,
  Image,
  Modal,
  Nav,
  P,
  Row,
  Select,
  TextInput,
  useToast,
} from '@hd/ui-components';
import styles from './edit.module.scss';
import React, { useRef } from 'react';
import { Dropdown, Form, Offcanvas, Tabs } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { IoIosArrowRoundBack } from 'react-icons/io';
import { IoEyeOutline } from 'react-icons/io5';
import { GoShareAndroid } from 'react-icons/go';
import { VscOpenPreview } from 'react-icons/vsc';

import {
  FetchDeleteImage,
  FetchDemoByStep,
  FetchDuplicateImage,
  FetchDeleteDemo,
  FetchMoveDemoInFolder,
  FetchUpdateDemoReq,
} from '../../store/demo/actions';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import { Eye } from 'lucide-react';
import { MdDriveFileRenameOutline } from 'react-icons/md';
import { FaRegCopy } from 'react-icons/fa6';
import { CommonUtils, DateUtils, FeatureAccessService } from '@api-sdk';
import { Badge } from 'react-bootstrap';
import {
  saveDeleteImage,
  saveDuplicateImage,
  saveReplaceDemoStepImage,
  setDeleteImageError,
  setDuplicateImageError,
  setReplaceDemoStepImageError,
} from '../../store/demo/reducer';
import Hotspot from './hotspot/hotspot';
import {
  defaultUpload,
  FetchChapterUpdate,
  generateTextToSpeech,
  saveBlurRegions,
  saveFinalAudio,
  updateStepCoordinates,
  uploadDemoImage,
} from '../../store/demo-edit/actions';
import {
  saveChapterUpdate,
  setChapterUpdateError,
} from '../../store/demo-edit/reducer';

import {
  defaultHospot,
  updateDefaultHospot,
  updateDemoSteptHospot,
} from '../../store/customization/actions';
import {
  saveUpdateDefaultHospot,
  setUpdateDefaultHospotError,
} from '../../store/customization/reducer';
import { getBranding } from '../../store/customization/actions';
import { FetchWorkspacesDetails } from '../../store/account/actions';
import { MdOutlineKeyboardArrowRight } from 'react-icons/md';
import { Howl } from 'howler';
import FeatureGate from '../featureGate/featureGate';
import { setDemoId } from '../../store/feature/reducer';
import { environment } from 'apps/happydemo/src/environments/environment';
import DemoAnalytics from '../analytics/demo-analytics/demo-analytics';
import { faChartLine, faEye, faCopy } from '@fortawesome/free-solid-svg-icons';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FiShare2 } from 'react-icons/fi';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export interface EditProps {}
interface ChapterSettings {
  linkSettings: {
    url: string;
    buttonName: string;
    animation: string;
    backgroundColor: { r: number; g: number; b: number; a: number };
    textColor: { r: number; g: number; b: number; a: number };
    openInNewTab: boolean;
  };
  emailSettings: {
    allowBusinessOnly: boolean;
    allowSkip: boolean;
    buttonName: string;
    email: string;
    backgroundColor: { r: number; g: number; b: number; a: number };
    textColor: { r: number; g: number; b: number; a: number };
  };
  passwordSettings: {
    password: string;
    buttonName: string;
    backgroundColor: { r: number; g: number; b: number; a: number };
    textColor: { r: number; g: number; b: number; a: number };
  };
  embedSettings: {
    url: string;
  };
}

interface AudioData {
  url: string;
  duration: number;
  isConverted: boolean;
  isPlaying: boolean;
  audio: HTMLAudioElement | null;
  voiceId: string;
}

export interface HotspotProperties {
  style: 'Pointer' | 'Custom area' | 'Callout';
  text: string;
  backgroundColor: { r: number; g: number; b: number; a: number };
  textColor: { r: number; g: number; b: number; a: number };
  destinationStep: string;
  position: 'Top' | 'Left' | 'Right' | 'Bottom';
}

interface Step {
  id: string;
  media_url: string;
  step_number: number;
  demo_id: string;
  element_content?: string;
  background_color?: any;
  text_color?: any;
}
interface UserDetails {
  user_id: string;
  demo_quota_allocated: number;
  demo_quota_consumption: number;
  voiceover_quota_allocated: number;
  voiceover_quota_consumption: number;
  workspace_quota_allocated: number;
  workspace_quota_consumption: number;
  created_at: string;
  updated_at: string;
}

interface Feature {
  plan_id: string;
  feature_key: string;
  status: boolean;
}

interface FeatureAccessResponse {
  user_details: UserDetails;
  feature_list: Feature[];
}

export function Edit(props: EditProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copyText, setCopyText] = useState<string>('');
  const [copyTextShow, setCopyTextShow] = useState<boolean>(false);
  const [copyEmbedText, setCopyEmbedText] = useState<string>('');
  const [copyEmbedTextShow, setCopyEmbedTextShow] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState(false);
  const [currentElementContent, setCurrentElementContent] = useState('');
  const [initialValues, setInitialValues] = useState({
    showNavigation: false,
    showText: false,
    hotspotTransparency: '',
    backgroundColor: '',
    textColor: '',
  });

  // Add new state variables for details, rename and move functionality
  const [showDetails, setShowDetails] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [newDemoName, setNewDemoName] = useState('');
  const [showMoveToWorkspace, setShowMoveToWorkspace] = useState(false);
  const [showMoveToFolder, setShowMoveToFolder] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsModalTriggered, setAnalyticsModalTriggered] = useState(false);
  const [shareDemo, setShareDemo] = useState(false);
  const [shareTab, setShareTab] = useState<'embed' | 'export' | 'personalized'>(
    'embed'
  );
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(setDemoId(id));
    }
  }, [id]);

  const handleBack = () => {
    navigate(`/demo/${id}`);
  };
  const handleEdit = () => {
    navigate(`/demo/${id}`);
  };
  const [isVoiceAllowed, setIsVoiceAllowed] = useState<boolean | null>(false);
  function getFeatureService(accessToken: string) {
    return new FeatureAccessService(environment.apiServerUrl, accessToken);
  }
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );

  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

     restrictionCall();
  },[]);

  const restrictionCall = async () => {
    const service = getFeatureService(session.access_token);
    const response: FeatureAccessResponse = await service.getFeatureAccess();

    const voiceQuota = response?.feature_list?.filter(
      (feature) => feature?.feature_key === 'voiceover_credits'
    );
    console.log('voiceQuota', voiceQuota, demoStepsDetails);

    setIsVoiceAllowed(
      response?.user_details?.voiceover_quota_allocated >
        response?.user_details?.voiceover_quota_consumption
    );
  };
  const userProfile = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const loading = useAppSelector(
    (state) => state.demoReducer.demoByStepLoading
  );
  const deleteImageError = useAppSelector(
    (state: any) => state.demoReducer.deleteImageError
  );

  const deleteImageLoading = useAppSelector(
    (state) => state.demoReducer.deleteImageLoading
  );
  const deleteImageResponse = useAppSelector(
    (state) => state.demoReducer.deleteImageResponse
  );
  const duplicateImageError = useAppSelector(
    (state: any) => state.demoReducer.duplicateImageError
  );
  const duplicateImageLoading = useAppSelector(
    (state) => state.demoReducer.duplicateImageLoading
  );
  const duplicateImageResponse = useAppSelector(
    (state) => state.demoReducer.duplicateImageResponse
  );
  const getImportHappyDemoError = useAppSelector(
    (state) => state.demoReducer.getImportHappyDemoError
  );
  const getImportHappyDemoLoading = useAppSelector(
    (state) => state.demoReducer.getImportHappyDemoLoading
  );
  const getImportHappyDemoResponse = useAppSelector(
    (state) => state.demoReducer.getImportHappyDemoResponse
  );
  const replaceDemoStepImageError = useAppSelector(
    (state: any) => state.demoReducer.replaceDemoStepImageError
  );
  const replaceDemoStepImageLoading = useAppSelector(
    (state) => state.demoReducer.replaceDemoStepImageLoading
  );
  const replaceDemoStepImageResponse = useAppSelector(
    (state) => state.demoReducer.replaceDemoStepImageResponse
  );
  const chapterUpdateError = useAppSelector(
    (state: any) => state.demoEditReducer.chapterUpdateError
  );
  const chapterUpdateResponse = useAppSelector(
    (state) => state.demoEditReducer.chapterUpdateResponse
  );
  const chapterUpdateloading = useAppSelector(
    (state) => state.demoEditReducer.chapterUpdateloading
  );
  const defaultHospotResponse = useAppSelector(
    (state) => state.customizationReducer.defaultHospotResponse
  );
  const defaultHospotErrorDetails = useAppSelector(
    (state) => state.customizationReducer.defaultHospotErrorDetails
  );
  const defaultHospotLoading = useAppSelector(
    (state) => state.customizationReducer.defaultHospotLoading
  );
  const updateDefaultHospotErrorDetails = useAppSelector(
    (state: any) => state.customizationReducer.updateDefaultHospotErrorDetails
  );
  const updateDefaultHospotLoading = useAppSelector(
    (state) => state.customizationReducer.updateDefaultHospotLoading
  );
  const updateDefaultHospotResponse = useAppSelector(
    (state) => state.customizationReducer.updateDefaultHospotResponse
  );
  const generateAudioResponse = useAppSelector(
    (state) => state.demoEditReducer.generateAudioResponse
  );
  const generateAudioLoading = useAppSelector(
    (state) => state.demoEditReducer.generateAudioLoading
  );
  const generateAudioError = useAppSelector(
    (state) => state.demoEditReducer.generateAudioError
  );
  const userDetails = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const uploadLibraryResponse = useAppSelector(
    (state) => state.demoEditReducer.uploadLibraryResponse
  );
  const uploadLibraryLoading = useAppSelector(
    (state) => state.demoEditReducer.updateLibraryLoading
  );
  const uploadLibraryError = useAppSelector(
    (state) => state.demoEditReducer.uploadLibraryError
  );
  const saveBlurLoading = useAppSelector(
    (state) => state.demoEditReducer.updateBlurLoading
  );
  const saveBlurError = useAppSelector(
    (state) => state.demoEditReducer.blurError
  );
  const saveBlurResponse = useAppSelector(
    (state) => state.demoEditReducer.saveBlurResponse
  );
  const saveUpdateDemoStepHotspot = useAppSelector(
    (state) => state.customizationReducer.updateDemoStepHospotResponse
  );
  const brandingDetails = useAppSelector(
    (state) => state.customizationReducer.getBrandingResponse
  );

  const featureCountValidation = useAppSelector(
    (state) => state.featureReducer.featureCountValidation
  );
  const [isVoiceoverQuotaExceeded, setIsVoiceoverQuotaExceeded] = useState<
    boolean | null
  >(null);

  useEffect(() => {
    setIsVoiceoverQuotaExceeded(
      featureCountValidation?.voiceover_credits?.used >=
        featureCountValidation?.voiceover_credits?.quota
    );
  }, [featureCountValidation]);

  useEffect(() => {
    if (!defaultHospotResponse && session) {
      dispatch(
        defaultHospot(session.access_token, userProfile?.defaultWorkspace.id)
      );
    }

    if (id) {
      setCopyText(`${window.location.origin}/demo/shared-demo/${id}`);
      setCopyEmbedText(
        `<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=${window.location.origin}/demo/shared-demo/${id} title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`
      );
    }

    if (defaultHospotResponse || demoStepsDetails) {
      if (defaultHospotResponse?.data) {
        setInitialValues((prevValues) => ({
          ...prevValues,
          showNavigation: Boolean(defaultHospotResponse.data.showNavigation),
          showText: Boolean(defaultHospotResponse.data.showText),
          hotspotTransparency:
            defaultHospotResponse.data.hotspotTransparency.toString(),
          backgroundColor: demoStepsDetails?.demoStep[0]?.background_color,
          textColor: demoStepsDetails?.demoStep[0]?.text_color,
        }));

        setSelectedBackColor({
          r: demoStepsDetails?.demoStep[0]?.background_color?.r,
          g: demoStepsDetails?.demoStep[0]?.background_color?.g,
          b: demoStepsDetails?.demoStep[0]?.background_color?.b,
          a: demoStepsDetails?.demoStep[0]?.background_color?.a,
        });

        const bgColorMatch =
          demoStepsDetails?.demoStep[0]?.background_color?.match(
            /rgba?\((\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)/
          );
        if (bgColorMatch) {
          setSelectedBackColor({
            r: parseInt(bgColorMatch[1]),
            g: parseInt(bgColorMatch[2]),
            b: parseInt(bgColorMatch[3]),
            a: parseInt(bgColorMatch[4]),
          });
        }

        setSelectedTextColor({
          r: demoStepsDetails?.demoStep[0]?.text_color?.r,
          g: demoStepsDetails?.demoStep[0]?.text_color?.g,
          b: demoStepsDetails?.demoStep[0]?.text_color?.b,
          a: demoStepsDetails?.demoStep[0]?.text_color?.a,
        });

        const textColorMatch = demoStepsDetails?.demoStep[0]?.text_color?.match(
          /rgba?\((\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)/
        );
        if (textColorMatch) {
          setSelectedTextColor({
            r: parseInt(textColorMatch[1]),
            g: parseInt(textColorMatch[2]),
            b: parseInt(textColorMatch[3]),
            a: parseInt(textColorMatch[4]),
          });
        }
      } else if (demoStepsDetails?.demoStep) {
        setInitialValues((prevValues) => ({
          ...prevValues,

          element_content: Boolean(demoStepsDetails?.demoStep?.element_content),
        }));
      }
    }
  }, [defaultHospotResponse, demoStepsDetails, session]);

  if (
    (!demoStepsDetails || demoStepsDetails.demo.id !== id) &&
    !loading &&
    id
  ) {
    dispatch(FetchDemoByStep(id, session.access_token));
  }
  useEffect(() => {
    if (
      (duplicateImageResponse || duplicateImageError) &&
      !duplicateImageLoading &&
      session &&
      id
    ) {
      if (duplicateImageResponse && !duplicateImageError && session && id) {
        toast({
          variant: 'default',
          title: 'Image has been duplicated successfully!',
          duration: 2000
        });
        dispatch(saveDuplicateImage(null as any));
        dispatch(FetchDemoByStep(id, session.access_token));
      }
      if (duplicateImageError) {
        dispatch(setDuplicateImageError(null as any));
        toast({
          variant: 'destructive',
          title: duplicateImageError,
          duration: 2000
        });
      }
    }

    if (
      (deleteImageResponse || deleteImageError) &&
      !deleteImageLoading &&
      session &&
      id
    ) {
      if (deleteImageResponse && !deleteImageError && session && id) {
        toast({
          variant: 'default',
          title: 'Image has been deleted successfully!',
          duration: 2000
        });
        dispatch(saveDeleteImage(null as any));
        dispatch(FetchDemoByStep(id, session.access_token));
      }
      if (deleteImageError) {
        dispatch(setDeleteImageError(null as any));
        toast({
          variant: 'destructive',
          title: deleteImageError,
          duration: 2000
        });
      }
    }

    if (
      (replaceDemoStepImageResponse || replaceDemoStepImageError) &&
      !replaceDemoStepImageLoading &&
      session &&
      id
    ) {
      if (
        replaceDemoStepImageResponse &&
        !replaceDemoStepImageError &&
        session &&
        id
      ) {
        toast({
          variant: 'default',
          title: 'Image has been replaced successfully!',
          duration: 2000
        });
        dispatch(saveReplaceDemoStepImage(null as any));
        dispatch(FetchDemoByStep(id, session.access_token));
      }
      if (replaceDemoStepImageError) {
        dispatch(setReplaceDemoStepImageError(null as any));
        toast({
          variant: 'destructive',
          title: replaceDemoStepImageError,
          duration: 2000
        });
      }
    }

    if (
      (chapterUpdateResponse || chapterUpdateError) &&
      !chapterUpdateloading
    ) {
      if (chapterUpdateResponse && !chapterUpdateError) {
        toast({
          variant: 'default',
          title: 'Chapter properties saved successfully!',
          duration: 2000
        });
        dispatch(saveChapterUpdate(null as any));
        dispatch(FetchDemoByStep(id, session.access_token));
      }
      if (chapterUpdateError) {
        toast({
          variant: 'destructive',
          title: chapterUpdateError,
          duration: 2000
        });
        dispatch(setChapterUpdateError(null as any));
      }
    }
  }, [
    userProfile,
    demoStepsDetails,
    getImportHappyDemoResponse,
    getImportHappyDemoLoading,
    getImportHappyDemoError,
    duplicateImageError,
    duplicateImageLoading,
    duplicateImageResponse,
    deleteImageError,
    deleteImageLoading,
    deleteImageResponse,
    replaceDemoStepImageError,
    replaceDemoStepImageLoading,
    replaceDemoStepImageResponse,
    chapterUpdateError,
    chapterUpdateResponse,
    chapterUpdateloading,
  ]);

  // useEffect(() => {
  //   if (tokanResponse) {
  //     setCopyText(`${window.location.origin}/share-demo/${tokanResponse}`);
  //     setCopyEmbedText(`<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=//${window.location.origin}/share-demo/${tokanResponse} title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`)
  //   }
  // }, [userProfile, demoStepsDetails, tokanResponse]);

  useEffect(() => {
    const handleKeyPress = (event: any) => {
      if (event.key === 'Escape') {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
      setIsFullscreen(!isFullscreen);
    };
    document.addEventListener('keydown', handleKeyPress);

    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

  const handleNext = () => {
    // if (demoStepsDetails && demoStepsDetails.steps) {
    //   setActiveIndex((prevIndex: any) => Math.min(prevIndex + 1, demoStepsDetails.steps.length - 1));
    // }
  };

  const handlePrev = () => {
    // if (demoStepsDetails && demoStepsDetails.steps) {
    //   setActiveIndex((prevIndex: any) => Math.max(prevIndex - 1, 0));
    // }
  };
  const handleCopyEmbedText = () => {
    setCopyEmbedTextShow(true);
    navigator.clipboard.writeText(copyEmbedText);
    setTimeout(() => {
      setShareDemo(false);
      setCopyEmbedTextShow(false);
    }, 2000);
  };

  const handleCopy = () => {
    setCopyTextShow(true);
    navigator.clipboard.writeText(copyText);
    setTimeout(() => {
      setShareDemo(false);
      setCopyTextShow(false);
    }, 2000);
  };

  const [key, setKey] = useState('Images');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };

  const [showHospotProperties, setShowHospotProperties] = useState(false);
  const [showChapterProperties, setShowChapterProperties] = useState(false);
  const [showUploadLibraryProperties, setShowUploadLibraryProperties] =
    useState(false);
  const [showVoiceoverProperties, setShowVoiceoverProperties] = useState(false);
  const [showBlurProperties, setShowBlurProperties] = useState(false);
  const [theme, setTheme] = useState('black');
  const [checkType, setCheckType] = useState('Link');
  const [StylesName, setStylesName] = useState('Pointer');
  const [stepPostion, setStepPostion] = useState('Auto');
  const [AddTitle, setAddTitle] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<any>({});
  const [checkedStepsID, setCheckedStepsID] = useState<any>();
  const [activeImg, setActiveImg] = useState<any>();
  const [stepActive, setStepActive] = useState<any>();
  const [showTitle, setShowTitle] = useState(true);
  const [showAddTitleModal, setShowAddTitleModal] = useState(false);
  const [stepHotspotSettings, setStepHotspotSettings] = useState<{
    [stepId: string]: {
      position: 'Top' | 'Left' | 'Right' | 'Bottom';
      enabled: boolean;
    };
  }>({});
  const [selectedBackColor, setSelectedBackColor] = useState({
    r: 241,
    g: 112,
    b: 19,
    a: 1,
  });
  const [selectedTextColor, setSelectedTextColor] = useState({
    r: 255,
    g: 255,
    b: 255,
    a: 1,
  });
  const handleBackColorChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedBackColor(color);
  };

  const handleTextColorChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedTextColor(color);
  };

  useEffect(() => {
    if (demoStepsDetails?.demoStep?.length > 0) {
      const firstStep = demoStepsDetails.demoStep[0];
      setActiveImg(firstStep.media_url);
      setStepActive(firstStep);
      setCheckedSteps({ [firstStep.id]: true });
      setCheckedStepsID(firstStep.id);

      // Initialize hotspot settings for all steps
      const hotspotSettings: {
        [stepId: string]: {
          position: 'Top' | 'Left' | 'Right' | 'Bottom';
          enabled: boolean;
        };
      } = {};
      demoStepsDetails.demoStep.forEach((step: any) => {
        hotspotSettings[step.id] = {
          position: step.position || 'Top',
          enabled: step.is_hotspot_enabled !== false,
        };
      });
      setStepHotspotSettings(hotspotSettings);
    }

    if (
      !updateDefaultHospotLoading &&
      (updateDefaultHospotResponse || updateDefaultHospotErrorDetails) &&
      session
    ) {
      if (updateDefaultHospotResponse && !updateDefaultHospotErrorDetails) {
        dispatch(
          defaultHospot(session.access_token, userProfile?.defaultWorkspace.id)
        );
        dispatch(saveUpdateDefaultHospot(null as any));
        toast({
          variant: 'default',
          title: 'Default hotspot settings has been updated successfully!',
          duration: 2000
        });
      }
      if (updateDefaultHospotErrorDetails) {
        dispatch(setUpdateDefaultHospotError(null as any));
        toast({
          variant: 'destructive',
          title: updateDefaultHospotErrorDetails,
          duration: 2000
        });
      }
    }
  }, [demoStepsDetails]);

  const handleOpenHotspotProperties = () => {
    setShowHospotProperties(true);
    if (stepActive && stepHotspotSettings[stepActive.id]) {
      const currentSettings = stepHotspotSettings[stepActive.id];
      updateHotspotProperties({ position: currentSettings.position });
      setHotspotEnabled(currentSettings.enabled);
    } else if (stepActive) {
      if (stepActive.position) {
        updateHotspotProperties({ position: stepActive.position });
      }
      setHotspotEnabled(stepActive.is_hotspot_enabled !== false);
    }
  };

  const updateStepHotspotSetting = (
    stepId: string,
    updates: Partial<{
      position: 'Top' | 'Left' | 'Right' | 'Bottom';
      enabled: boolean;
    }>
  ) => {
    setStepHotspotSettings((prev) => ({
      ...prev,
      [stepId]: {
        ...prev[stepId],
        ...updates,
      },
    }));
  };

  const handlePositionChange = (
    position: 'Top' | 'Left' | 'Right' | 'Bottom'
  ) => {
    updateHotspotProperties({ position });
    if (stepActive) {
      updateStepHotspotSetting(stepActive.id, { position });
    }
  };

  // Update the enable/disable handler
  const handleHotspotEnabledChange = (enabled: boolean) => {
    setHotspotEnabled(enabled);
    if (stepActive) {
      updateStepHotspotSetting(stepActive.id, { enabled });
    }
  };

  useEffect(() => {
    if (demoStepsDetails?.demoStep && stepActive?.id) {
      const currentStepIndex = demoStepsDetails.demoStep.findIndex(
        (step: any) => step.id === stepActive.id
      );
      if (currentStepIndex !== -1) {
        const updatedStep = demoStepsDetails.demoStep[currentStepIndex];
        setCheckedStepsID(stepActive.id);
        setStepActive(updatedStep);
        setStepHotspotSettings((prev) => ({
          ...prev,
          [updatedStep.id]: {
            position: updatedStep.position || 'Top',
            enabled: updatedStep.is_hotspot_enabled !== false,
          },
        }));
      }
    }
  }, [demoStepsDetails]);

  const handleEditElementContent = (content: string) => {
    setCurrentElementContent(content);
  };

  // useEffect(() => {
  //   if (uploadLibraryResponse && session) {

  //     console.log("workspace234", userDetails.defaultWorkspace.id);
  //     dispatch(defaultUpload(userDetails.defaultWorkspace.id, session.access_token));
  //   }
  // }, [showUploadLibraryProperties]);
  useEffect(() => {
    if (stepActive) {
      if (stepActive.element_content) {
        setCurrentElementContent(stepActive.element_content);
      } else {
        setCurrentElementContent('');
      }

      if (stepActive.position) {
        updateHotspotProperties({ position: stepActive.position });
      } else {
        updateHotspotProperties({ position: 'Top' });
      }
    }
  }, [stepActive]);

  const [selectedImage, setSelectedImage] = useState<any>(null);
  
  const hasUploaded = useRef(false);

  useEffect(() => {
    if (
      !hasUploaded.current &&
      session &&
      userDetails?.defaultWorkspace?.id &&
      !uploadLibraryResponse?.demo?.demos?.length
    ) {
      hasUploaded.current = true;
      console.log("hee")
      dispatch(
        defaultUpload(userDetails?.defaultWorkspace?.id, session.access_token)
      );
    }
  }, [session, userDetails, uploadLibraryResponse]);

  const handleShowSearch = () => {
    setShowUploadLibraryProperties(true);
  };
  const [steps, setSteps] = useState<string[]>([]);
  const [textUpdated, setTextUpdated] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [textArray, setTextArray] = useState<{ [key: string]: string }>({});
  const addStep = () => setSteps([...steps, '']);
  const removeStep = (index: any) => {
    setSteps(steps.filter((_, i) => i !== index));
  };
  const updateStep = (index: number, value: string) => {
    setSteps((prev) => {
      const newSteps = [...prev];
      newSteps[index] = value;
      return newSteps;
    });
    const stepId = demoStepsDetails.demoStep[index]?.id;
    if (stepId) {
      setTextArray((prev) => ({
        ...prev,
        [stepId]: value,
      }));

      // Clean up existing audio if it exists
      // const existingAudio = audioArray[stepId];
      // if (existingAudio?.audio) {
      //   existingAudio.audio.pause();
      //   existingAudio.audio.currentTime = 0;
      // }

      // // Reset audio array by removing the entry completely when text changes
      // setAudioArray(prev => {
      //   const newAudioArray = { ...prev };
      //   // Remove the audio entry completely so it will be regenerated
      //   delete newAudioArray[stepId];
      //   return newAudioArray;
      // });

      // Mark text as updated to show yellow microphone icon
      setTextUpdated((prev) => ({
        ...prev,
        [stepId]: true,
      }));
    }
  };
  // Add type annotation for handleCheck
  const handleCheck = (stepId: string, step: Step) => {
    setActiveImg(step.media_url);
    setStepActive(step);
    setCheckedSteps({
      [stepId]: {
        checked: true,
        step_number: step.step_number,
      },
    });
    setCheckedStepsID(stepId);
    setShowTitle(false);
    setShowAddTitleModal(false);

    // Update URL with current step
    setSearchParams({ step: stepId });
    // Update current element content
    if (step.element_content) {
      setCurrentElementContent(step.element_content);
    } else {
      setCurrentElementContent('');
    }
  };

  useEffect(() => {
    if (demoStepsDetails?.demoStep?.length > 0) {
      const stepParam = searchParams.get('step');
      let targetStep: Step | undefined;

      if (stepParam) {
        // Try to find the step by ID first
        targetStep = demoStepsDetails.demoStep.find(
          (step: Step) => step.id === stepParam
        );

        if (!targetStep) {
          // If not found by ID, try to find by step number
          const stepNumber = parseInt(stepParam);
          if (!isNaN(stepNumber)) {
            targetStep = demoStepsDetails.demoStep.find(
              (step: Step) => step.step_number === stepNumber
            );
          }
        }
      }
      const finalStep: Step = targetStep || demoStepsDetails.demoStep[0];
      handleCheck(finalStep.id, finalStep);
    }
  }, [demoStepsDetails, searchParams]);

  const [titleText, setTitleText] = useState('Welcome to our demo');
  const [subtitleText, setSubtitleText] = useState(
    'Click below for a step-by-step walkthrough of our product'
  );

  const [chapterProperties, setChapterProperties] = useState<ChapterSettings>({
    linkSettings: {
      url: '',
      buttonName: 'Get Started',
      animation: '',
      backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
      textColor: { r: 255, g: 255, b: 255, a: 100 },
      openInNewTab: false,
    },
    emailSettings: {
      allowBusinessOnly: false,
      allowSkip: false,
      buttonName: 'Click Here',
      email: '',
      backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
      textColor: { r: 255, g: 255, b: 255, a: 100 },
    },
    passwordSettings: {
      password: '',
      buttonName: 'Click Here',
      backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
      textColor: { r: 255, g: 255, b: 255, a: 100 },
    },
    embedSettings: {
      url: '',
    },
  });

  const [linkColors, setLinkColors] = useState({
    backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
    textColor: { r: 255, g: 255, b: 255, a: 100 },
  });

  const [emailColors, setEmailColors] = useState({
    backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
    textColor: { r: 255, g: 255, b: 255, a: 100 },
  });

  const [passwordColors, setPasswordColors] = useState({
    backgroundColor: { r: 241, g: 112, b: 19, a: 100 },
    textColor: { r: 255, g: 255, b: 255, a: 100 },
  });

  useEffect(() => {
    if (demoStepsDetails && demoStepsDetails.demoEditData) {
      const step = demoStepsDetails.demoEditData;
      setChapterProperties({
        linkSettings: {
          url: step.link_thumbnail_url || '',
          buttonName: step.link_btn_text || 'Get Started',
          animation: step.link_animation || '',
          backgroundColor: {
            r: parseInt(step.link_btn_background_color.r),
            g: parseInt(step.link_btn_background_color.g),
            b: parseInt(step.link_btn_background_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.link_btn_background_color.a) * 100,
          },
          textColor: {
            r: parseInt(step.link_btn_text_color.r),
            g: parseInt(step.link_btn_text_color.g),
            b: parseInt(step.link_btn_text_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.link_btn_text_color.a) * 100,
          },
          openInNewTab: false,
        },
        emailSettings: {
          allowBusinessOnly: step.is_business_email === 'true',
          allowSkip: step.is_email_skip === 'true',
          buttonName: step.email_btn_text || 'Click Here',
          email: '',
          backgroundColor: {
            r: parseInt(step.email_btn_background_color.r),
            g: parseInt(step.email_btn_background_color.g),
            b: parseInt(step.email_btn_background_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.email_btn_background_color.a) * 100,
          },
          textColor: {
            r: parseInt(step.email_btn_text_color.r),
            g: parseInt(step.email_btn_text_color.g),
            b: parseInt(step.email_btn_text_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.email_btn_text_color.a) * 100,
          },
        },
        passwordSettings: {
          password: step.password || '',
          buttonName: step.password_btn_text || 'Click Here',
          backgroundColor: {
            r: parseInt(step.password_btn_background_color.r),
            g: parseInt(step.password_btn_background_color.g),
            b: parseInt(step.password_btn_background_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.password_btn_background_color.a) * 100,
          },
          textColor: {
            r: parseInt(step.password_btn_text_color.r),
            g: parseInt(step.password_btn_text_color.g),
            b: parseInt(step.password_btn_text_color.b),
            // Convert decimal alpha to percentage (multiply by 100)
            a: parseFloat(step.password_btn_text_color.a) * 100,
          },
        },
        embedSettings: {
          url: step.embed_url || '',
        },
      });

      // Update other related states
      setTheme(step.theme || 'black');
      setCheckType(step.type || 'Link');
      setTitleText(step.title || 'Welcome to our demo');
      setSubtitleText(
        step.sub_title ||
          'Click below for a step-by-step walkthrough of our product'
      );
    }
  }, [demoStepsDetails]);

  // Add handler for saving chapter properties
  const handleSaveChapterProperties = () => {
    // Log based on the selected type
    const updateData = {
      theme,
      type: checkType,
      title: titleText,
      sub_title: subtitleText,
      // Populate link settings if applicable
      ...(checkType === 'Link' && {
        link_btn_type: chapterProperties.linkSettings.buttonName,
        link_animation: chapterProperties.linkSettings.animation,
        link_btn_text: chapterProperties.linkSettings.buttonName,
        link_btn_background_color: `rgba(${chapterProperties.linkSettings.backgroundColor.r},${chapterProperties.linkSettings.backgroundColor.g},${chapterProperties.linkSettings.backgroundColor.b},${chapterProperties.linkSettings.backgroundColor.a})`,
        link_btn_text_color: `rgba(${chapterProperties.linkSettings.textColor.r},${chapterProperties.linkSettings.textColor.g},${chapterProperties.linkSettings.textColor.b},${chapterProperties.linkSettings.textColor.a})`,
        thumbnail_url: chapterProperties.linkSettings.url,
      }),
      // Populate email settings if applicable
      ...(checkType === 'Collect email' && {
        is_business_email: chapterProperties.emailSettings.allowBusinessOnly
          ? 'true'
          : 'false',
        is_email_skip: chapterProperties.emailSettings.allowSkip
          ? 'true'
          : 'false',
        email_btn_text: chapterProperties.emailSettings.buttonName,
        email_btn_background_color: `rgba(${chapterProperties.emailSettings.backgroundColor.r},${chapterProperties.emailSettings.backgroundColor.g},${chapterProperties.emailSettings.backgroundColor.b},${chapterProperties.emailSettings.backgroundColor.a})`,
        email_btn_text_color: `rgba(${chapterProperties.emailSettings.textColor.r},${chapterProperties.emailSettings.textColor.g},${chapterProperties.emailSettings.textColor.b},${chapterProperties.emailSettings.textColor.a})`,
      }),
      // Populate password settings if applicable
      ...(checkType === 'Password protected' && {
        password: chapterProperties.passwordSettings.password,
        password_btn_background_color: `rgba(${chapterProperties.passwordSettings.backgroundColor.r},${chapterProperties.passwordSettings.backgroundColor.g},${chapterProperties.passwordSettings.backgroundColor.b},${chapterProperties.passwordSettings.backgroundColor.a})`,
        password_btn_text_color: `rgba(${chapterProperties.passwordSettings.textColor.r},${chapterProperties.passwordSettings.textColor.g},${chapterProperties.passwordSettings.textColor.b},${chapterProperties.passwordSettings.textColor.a})`,
      }),
      // Populate embed settings if applicable
      ...(checkType === 'Embed forms and apps' && {
        embed_url: chapterProperties.embedSettings.url,
      }),
    };

    if (updateData && id && session) {
      dispatch(FetchChapterUpdate(updateData, id, session.access_token));
    }

    // Close the properties panel and reset title mode
    // setShowChapterProperties(false);
    // setAddTitle(false);

    // Show success toast
  };

  type SettingType = 'link' | 'email' | 'password' | 'embed';

  // Update the handleInputChange function
  const handleInputChange = (
    settingType: SettingType,
    field: string,
    value: any
  ) => {
    setChapterProperties((prev) => ({
      ...prev,
      [`${settingType}Settings` as keyof ChapterSettings]: {
        ...prev[`${settingType}Settings` as keyof ChapterSettings],
        [field]: value,
      },
    }));
  };

  const handleBackColorcheckTypeChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    switch (checkType) {
      case 'Link':
        setLinkColors((prev) => ({ ...prev, backgroundColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          linkSettings: {
            ...prev.linkSettings,
            backgroundColor: color,
          },
        }));
        break;
      case 'Collect email':
        setEmailColors((prev) => ({ ...prev, backgroundColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          emailSettings: {
            ...prev.emailSettings,
            backgroundColor: color,
          },
        }));
        break;
      case 'Password protected':
        setPasswordColors((prev) => ({ ...prev, backgroundColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          passwordSettings: {
            ...prev.passwordSettings,
            backgroundColor: color,
          },
        }));
        break;
    }
  };

  // Update the handleTextColorcheckTypeChange function
  const handleTextColorcheckTypeChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    switch (checkType) {
      case 'Link':
        setLinkColors((prev) => ({ ...prev, textColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          linkSettings: {
            ...prev.linkSettings,
            textColor: color,
          },
        }));
        break;
      case 'Collect email':
        setEmailColors((prev) => ({ ...prev, textColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          emailSettings: {
            ...prev.emailSettings,
            textColor: color,
          },
        }));
        break;
      case 'Password protected':
        setPasswordColors((prev) => ({ ...prev, textColor: color }));
        setChapterProperties((prev) => ({
          ...prev,
          passwordSettings: {
            ...prev.passwordSettings,
            textColor: color,
          },
        }));
        break;
    }
  };

  useEffect(() => {
    if (demoStepsDetails?.demoStep) {
      const contentSteps = demoStepsDetails.demoStep.map(
        (step: any) => step.element_content || ''
      );
      setSteps(contentSteps);
    }
  }, [demoStepsDetails]);

  const [hotspotProperties, setHotspotProperties] = useState<HotspotProperties>(
    {
      style: 'Pointer',
      text: '',
      backgroundColor: { r: 123, g: 44, b: 191, a: 1 },
      textColor: { r: 255, g: 255, b: 255, a: 1 },
      destinationStep: '',
      position: 'Top',
    }
  );

  const [hotspotEnabled, setHotspotEnabled] = useState(true);
  const updateHotspotProperties = (updates: Partial<HotspotProperties>) => {
    setHotspotProperties((prev) => ({ ...prev, ...updates }));
  };
  const [isBlurMode, setIsBlurMode] = useState(false);
  const [blurRegions, setBlurRegions] = useState<any[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  useEffect(() => {
    if (demoStepsDetails?.blur) {
      const currentStepBlurRegions = demoStepsDetails.blur
        .filter(
          (region: any) =>
            region.step_id === stepActive?.id &&
            region.x_coordinate !== null &&
            region.y_coordinate !== null
        )
        .map((region: any, index: number) => ({
          ...region,
          id: region.id || `blur-region-${index}`,
          width: Math.abs(region.width || 0),
          height: Math.abs(region.height || 0),
        }));
      setBlurRegions(currentStepBlurRegions);
    } else {
      setBlurRegions([]);
    }
  }, [stepActive, demoStepsDetails]);

  const handleBlurRegionChange = (regions: any[]) => {
    setBlurRegions(regions);
  };

  const handleSaveBlurRegions = async () => {
    try {
      if (!stepActive?.id) return;

      const currentStepId = stepActive.id;
      const currentIndex = demoStepsDetails?.demoStep?.findIndex(
        (step: any) => step.id === currentStepId
      );

      await dispatch(
        saveBlurRegions(
          stepActive.demo_id,
          stepActive.id,
          blurRegions,
          session.access_token
        )
      );
      await dispatch(
        FetchDemoByStep(demoStepsDetails.demo.id, session.access_token)
      );

      setTimeout(() => {
        if (demoStepsDetails?.demoStep && currentIndex !== -1) {
          const stepToActivate = demoStepsDetails.demoStep[currentIndex];
          if (stepToActivate) {
            setCheckedStepsID(stepToActivate.id);
            setStepActive(stepToActivate);
          }
        }
      }, 100);

      toast({
        variant: 'default',
        title: 'Blur regions saved successfully',
        duration: 2000
      });

      setIsBlurMode(false);
    } catch (error) {
      console.error('Error saving blur regions:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to save blur regions',
        description: 'Please try again',
        duration: 2000
      });
    }
  };

  const [selectedVoices, setSelectedVoices] = useState<{
    [key: string]: string;
  }>({});
  const [audioPlayers, setAudioPlayers] = useState<{ [key: string]: any }>({});
  const [isGenerating, setIsGenerating] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [isPlaying, setIsPlaying] = useState<{ [key: string]: boolean }>({});
  const [audioDurations, setAudioDurations] = useState<{
    [key: string]: number;
  }>({});
  const [audioUrls, setAudioUrls] = useState<{ [key: string]: string }>({});
  const [pendingRequests, setPendingRequests] = useState<{
    [key: string]: { voiceId: string; timestamp: number };
  }>({});

  const handlePlayAudio = async (index: number) => {
    const step = demoStepsDetails.demoStep[index];
    if (!step) return;

    const stepId = step.id;
    const selectedVoice = selectedVoices[stepId] || 'Joanna';

    if (isPlaying[stepId]) {
      pauseAudio(stepId);
      return;
    }

    const hasValidAudio =
      audioPlayers[stepId] &&
      audioPlayers[stepId].voiceId === selectedVoice &&
      audioPlayers[stepId].howl;

    if (hasValidAudio) {
      playExistingAudio(stepId);
    } else {
      await generateNewAudio(step, index, selectedVoice);
    }
  };

  const playExistingAudio = (stepId: string) => {
    stopAllAudio();
    const player = audioPlayers[stepId];
    if (player?.howl) {
      player.howl.play();
      setIsPlaying((prev) => ({ ...prev, [stepId]: true }));
    }
  };

  const pauseAudio = (stepId: string) => {
    const player = audioPlayers[stepId];
    if (player?.howl) {
      player.howl.pause();
    }
    setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
  };

  const stopAllAudio = () => {
    Object.entries(audioPlayers).forEach(([stepId, player]) => {
      if (player?.howl) {
        player.howl.stop();
      }
    });
    setIsPlaying({});
  };

  const generateNewAudio = async (
    step: any,
    index: number,
    voiceId: string
  ) => {
    const stepId = step.id;
    setIsGenerating((prev) => ({ ...prev, [stepId]: true }));

    if (audioPlayers[stepId]?.howl) {
      audioPlayers[stepId].howl.unload();
      setAudioPlayers((prev) => {
        const newState = { ...prev };
        delete newState[stepId];
        return newState;
      });
    }

    setPendingRequests((prev) => ({
      ...prev,
      [stepId]: {
        voiceId: voiceId,
        timestamp: Date.now(),
      },
    }));

    const requestData = {
      workspaceId: demoStepsDetails.demo.workspace_id,
      userId: userDetails.id,
      demoId: demoStepsDetails.demo.id,
      steps: [
        {
          stepId: stepId,
          text: steps[index] || '',
          voiceId: voiceId,
          engine: null,
          withPolly: false,
        },
      ],
    };

    try {
      await dispatch(generateTextToSpeech(requestData, session.access_token));
    } catch (error) {
      console.error(`❌ Error generating audio for step ${stepId}:`, error);
      setIsGenerating((prev) => ({ ...prev, [stepId]: false }));

      setPendingRequests((prev) => {
        const newState = { ...prev };
        delete newState[stepId];
        return newState;
      });

      toast({
        variant: 'destructive',
        title: 'Error generating audio',
        duration: 2000
      });
    }
  };

  // Monitor Redux response and create audio player
  useEffect(() => {
    if (
      generateAudioResponse?.data?.audioUrl &&
      generateAudioResponse?.data?.stepId
    ) {
      const responseStepId = generateAudioResponse.data.stepId;
      const responseVoiceId = generateAudioResponse.data.voiceId;
      const audioUrl = generateAudioResponse.data.audioUrl;
      const audioDuration = generateAudioResponse.data.audioDuration || 0;

      const pendingRequest = pendingRequests[responseStepId];
      if (!pendingRequest) {
        console.log(`⚠️ No pending request found for step: ${responseStepId}`);
        return;
      }

      if (pendingRequest.voiceId !== responseVoiceId) {
        setPendingRequests((prev) => {
          const newState = { ...prev };
          delete newState[responseStepId];
          return newState;
        });
        setIsGenerating((prev) => ({ ...prev, [responseStepId]: false }));
        return;
      }

      const currentSelectedVoice = selectedVoices[responseStepId] || 'Joanna';
      if (currentSelectedVoice !== responseVoiceId) {
        setPendingRequests((prev) => {
          const newState = { ...prev };
          delete newState[responseStepId];
          return newState;
        });
        setIsGenerating((prev) => ({ ...prev, [responseStepId]: false }));
        return;
      }

      createAudioPlayerAndPlay(
        responseStepId,
        responseVoiceId,
        audioUrl,
        audioDuration
      );
      setPendingRequests((prev) => {
        const newState = { ...prev };
        delete newState[responseStepId];
        return newState;
      });

      setIsGenerating((prev) => ({ ...prev, [responseStepId]: false }));
    }
  }, [generateAudioResponse, pendingRequests, selectedVoices]);

  const createAudioPlayerAndPlay = async (
    stepId: string,
    voiceId: string,
    audioUrl: string,
    audioDuration: number
  ) => {
    return new Promise<void>((resolve, reject) => {
      // Create Howler instance
      const howl = new Howl({
        src: [`${audioUrl}?t=${Date.now()}`],
        html5: true,
        preload: true,
        volume: 1.0,
        onload: () => {
          // Double-check voice is still selected before auto-playing
          const stillCurrentVoice = selectedVoices[stepId] || 'Joanna';
          if (stillCurrentVoice === voiceId) {
            stopAllAudio();
            howl.play();
            setIsPlaying((prev) => ({ ...prev, [stepId]: true }));
            resolve();
          } else {
            howl.unload();
            reject(new Error('Voice changed'));
          }
        },
        onplay: () => {
          console.log(`▶️ Audio started playing for step: ${stepId}`);
          setIsPlaying((prev) => ({ ...prev, [stepId]: true }));
        },
        onend: () => {
          console.log(`⏹️ Audio ended for step: ${stepId}`);
          setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
        },
        onstop: () => {
          setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
        },
        onpause: () => {
          setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
        },
        onloaderror: (id: number, error: any) => {
          console.error(`❌ Audio load error for step ${stepId}:`, error);
          setIsGenerating((prev) => ({ ...prev, [stepId]: false }));
          toast({
            variant: 'destructive',
            title: 'Error loading audio',
            duration: 2000
          });
          reject(error);
        },
        onplayerror: (id: number, error: any) => {
          console.error(`❌ Audio play error for step ${stepId}:`, error);
          setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
          reject(error);
        },
      });

      // Store the player and metadata
      setAudioPlayers((prev) => ({
        ...prev,
        [stepId]: {
          howl,
          voiceId,
          url: audioUrl,
          createdAt: Date.now(),
        },
      }));

      setAudioUrls((prev) => ({ ...prev, [stepId]: audioUrl }));
      setAudioDurations((prev) => ({ ...prev, [stepId]: audioDuration }));
    });
  };

  const handleVoiceChange = (stepId: string, newVoice: string) => {
    if (audioPlayers[stepId]?.howl) {
      audioPlayers[stepId].howl.unload();
      setAudioPlayers((prev) => {
        const newState = { ...prev };
        delete newState[stepId];
        return newState;
      });
    }

    // Cancel any pending request for this step
    setPendingRequests((prev) => {
      const newState = { ...prev };
      delete newState[stepId];
      return newState;
    });

    // Update voice selection
    setSelectedVoices((prev) => ({
      ...prev,
      [stepId]: newVoice,
    }));

    // Reset states
    setIsPlaying((prev) => ({ ...prev, [stepId]: false }));
    setIsGenerating((prev) => ({ ...prev, [stepId]: false }));

    // Update text updated state if needed
    setTextUpdated((prev) => ({
      ...prev,
      [stepId]: true,
    }));

    // Auto-generate audio for the new voice
    const stepIndex = demoStepsDetails.demoStep.findIndex(
      (step: any) => step.id === stepId
    );
    if (stepIndex !== -1) {
      console.log(`🚀 Auto-generating audio for new voice: ${newVoice}`);
      setTimeout(() => {
        generateNewAudio(
          demoStepsDetails.demoStep[stepIndex],
          stepIndex,
          newVoice
        );
      }, 100);
    }
  };

  // Initialize default voices on component mount
  useEffect(() => {
    if (
      demoStepsDetails?.demoStep &&
      Object.keys(selectedVoices).length === 0
    ) {
      const defaultVoices: { [key: string]: string } = {};
      demoStepsDetails.demoStep.forEach((step: any) => {
        defaultVoices[step.id] = 'Joanna';
      });
      setSelectedVoices(defaultVoices);
    }
  }, [demoStepsDetails?.demoStep]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(audioPlayers).forEach((player: any) => {
        if (player?.howl) {
          player.howl.unload();
        }
      });
    };
  }, []);

  const updateDemoNameCatagaryError = useAppSelector(
    (state: any) => state.demoReducer.updateDemoNameCatagaryError
  );
  const updateDemoNameCatagaryloading = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryloading
  );
  const updateDemoNameCatagaryResponse = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryResponse
  );
  const folderListResponse = useAppSelector(
    (state) => state.folderReducer.folderListResponse
  );
  const deleteDemoResponse = useAppSelector(
    (state) => state.demoReducer.deleteDemoResponse
  );
  const deleteDemoError = useAppSelector(
    (state) => state.demoReducer.deleteDemoError
  );
  const deleteDemoLoading = useAppSelector(
    (state) => state.demoReducer.deleteDemoLoading
  );
  const moveDemoInFolderResponse = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderResponse
  );
  const moveDemoInFolderError = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderError
  );
  const moveDemoInFolderLoading = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderLoading
  );

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDemoName.trim() || updateDemoNameCatagaryloading) return;

    try {
      if (id && session?.access_token) {
        dispatch(
          FetchUpdateDemoReq(
            {
              title: newDemoName,
              category: demoStepsDetails?.demo?.category || '',
            },
            id,
            session.access_token
          )
        );
      }
    } catch (error) {
      console.error('Error renaming demo:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to rename demo',
        duration: 2000
      });
    }
  };

  const handleDeleteDemo = () => {
    if (id && session?.access_token) {
      dispatch(FetchDeleteDemo({ id }, session.access_token));
    }
  };

  const handleMoveToFolder = () => {
    if (id && selectedFolder && session?.access_token) {
      dispatch(
        FetchMoveDemoInFolder(
          {
            demoId: id,
            folderId: selectedFolder,
          },
          session.access_token
        )
      );
    }
  };

  useEffect(() => {
    if (
      (updateDemoNameCatagaryResponse || updateDemoNameCatagaryError) &&
      !updateDemoNameCatagaryloading
    ) {
      if (updateDemoNameCatagaryResponse && !updateDemoNameCatagaryError) {
        toast({
          variant: 'default',
          title: 'Demo renamed successfully!',
          duration: 2000
        });

        dispatch(FetchDemoByStep(id, session.access_token));
        setShowRename(false);
        setNewDemoName('');
      }
      if (updateDemoNameCatagaryError) {
        toast({
          variant: 'destructive',
          title: updateDemoNameCatagaryError,
          duration: 2000
        });
      }
    }
  }, [
    updateDemoNameCatagaryResponse,
    updateDemoNameCatagaryError,
    updateDemoNameCatagaryloading,
  ]);

  useEffect(() => {
    if ((deleteDemoResponse || deleteDemoError) && !deleteDemoLoading) {
      setShowDeleteConfirm(false);
      if (deleteDemoResponse && !deleteDemoError) {
        toast({
          variant: 'default',
          title: 'Demo deleted successfully!',
          duration: 2000
        });
        navigate('/dashboard');
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          duration: 2000,
          title:
            typeof deleteDemoError === 'string'
              ? deleteDemoError
              : 'Failed to delete demo',
        });
        
      }
    }
  }, [deleteDemoResponse, deleteDemoError, deleteDemoLoading]);

  useEffect(() => {
    if (
      (moveDemoInFolderResponse || moveDemoInFolderError) &&
      !moveDemoInFolderLoading
    ) {
      setShowMoveToFolder(false);
      if (moveDemoInFolderResponse && !moveDemoInFolderError) {
        if (
          moveDemoInFolderResponse.message === 'Demo is already in this folder'
        ) {
          toast({
            variant: 'destructive',
            title: 'Demo is already in this folder',
            description:
              'This demo has already been moved to the selected folder.',
              duration: 2000
          });
        } else {
          toast({
            variant: 'default',
            title: 'Demo moved to folder successfully!',
            duration: 2000
          });
        }
      }
      if (moveDemoInFolderError) {
        toast({
          variant: 'destructive',
          title:
            typeof moveDemoInFolderError === 'string'
              ? moveDemoInFolderError
              : 'Failed to move demo to folder',
              duration: 2000
        });
      }
    }
  }, [
    moveDemoInFolderResponse,
    moveDemoInFolderError,
    moveDemoInFolderLoading,
  ]);

  useEffect(() => {
    if (
      showAnalytics &&
      !userProfile &&
      session?.access_token &&
      !analyticsModalTriggered
    ) {
      setAnalyticsModalTriggered(true);
      dispatch(FetchWorkspacesDetails(session.access_token));
    }
    if (!showAnalytics) {
      setAnalyticsModalTriggered(false);
    }
  }, [showAnalytics, userProfile, session, dispatch, analyticsModalTriggered]);

  useEffect(() => {
    if (userProfile?.defaultWorkspace?.id && session?.access_token) {
      dispatch(
        getBranding(session.access_token, userProfile.defaultWorkspace.id)
      );
    }
  }, [userProfile, session]);

  // Keep track of current step when data refreshes
  useEffect(() => {
    if (demoStepsDetails?.demoStep && stepActive?.id) {
      const currentStepIndex = demoStepsDetails.demoStep.findIndex(
        (step: any) => step.id === stepActive.id
      );
      if (currentStepIndex !== -1) {
        setCheckedStepsID(stepActive.id);
        setStepActive(demoStepsDetails.demoStep[currentStepIndex]);
      }
    }
  }, [demoStepsDetails]);

  const getPlayButtonIcon = (index: number) => {
    const stepId = demoStepsDetails.demoStep[index]?.id;
    if (!stepId) return null;

    const isCurrentlyGenerating = isGenerating[stepId];
    const isCurrentlyPlaying = isPlaying[stepId];
    const selectedVoice = selectedVoices[stepId] || 'Joanna';
    const hasValidAudio = audioPlayers[stepId]?.voiceId === selectedVoice;

    // Show loading spinner if generating
    if (isCurrentlyGenerating) {
      return (
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      );
    }

    // Show pause if currently playing
    if (isCurrentlyPlaying) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8 text-red-500"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    // Show green play if audio is ready
    if (hasValidAudio) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8 text-green-500"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
            clipRule="evenodd"
          />
        </svg>
      );
    }
    // Show orange play for generate
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8 text-blue-500"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
          clipRule="evenodd"
        />
      </svg>
    );
  };

  return loading ? (
    <div className={styles['loadercontainer']}>
      <span className={styles['loader']}></span>
    </div>
  ) : (
    <div className={styles['container']}>
      <style>
        {`
          .toaster-container {
            z-index: 9999 !important;
          }
          .offcanvas {
            z-index: 0 !important;
          }
        `}
      </style>
      <Div className="header">
        <Div className="leftside gap-3">
          <span
            className={
              'relative border-none !bg-white shadow-none gap-1 d-flex justify-center items-center'
            }
            onClick={handleBack}
          >
            <IoIosArrowRoundBack
              title="Back"
              className="!text-xl cursor-pointer"
            />
          </span>
          <a href="/" title="Home">
            <Image
              src="./assets/icons/logo.png"
              alt="Analytics"
              className="h-6 me-2"
            />
          </a>
          {/* <Button
            variant="white"
            className={
              'relative flex justify-center items-center d-flex align-items-center gap-1'
            }
            onClick={() => setShowDetails(true)}
          >
            <IoEyeOutline />
            <span>View</span>
          </Button> */}
          {/* <Button
            variant="white"
            title="Rename Demo"
            className={
              'relative flex justify-center items-center d-flex align-items-center gap-1'
            }
            onClick={() => {
              setShowRename(true);
              setNewDemoName(demoStepsDetails?.demo?.title || '');
            }}
          >
            <span
              style={{
                display: 'flex',
                justifyContent: 'left',
                alignItems: 'left',
              }}
            >
              {demoStepsDetails?.demo?.title || 'Demo Name'}
            </span>
            <MdDriveFileRenameOutline className="text-gray-600 w-[15px]" />
          </Button> */}

          {/* <Button
            variant="white"
            className={`analyticsIconBtn !w-[40px] !ms-0 !h-[40px] flex justify-center items-center p-0`}
            style={{ minWidth: 0 }}
            onClick={() => setShowAnalytics(true)}
            title="Show Analytics"
          >
            <Image
              src="./assets/icons/Analytics.svg"
              alt="Analytics"
              className="w-4 h-4"
            />
          </Button> */}
        </Div>

        <Div className="d-flex align-items-center gap-2">
          <span
            title="Rename"
            className={
              'relative flex justify-center items-center d-flex align-items-center gap-2'
            }
            onClick={() => {
              setShowRename(true);
              setNewDemoName(demoStepsDetails?.demo?.title || '');
            }}
          >
            <span
              style={{
                display: 'flex',
                justifyContent: 'left',
                alignItems: 'left',
                fontSize: '16px',
                fontWeight: '600',
                color: '#000',
              }}
            >
              {demoStepsDetails?.demo?.title || 'Demo Name'}
            </span>
            <MdDriveFileRenameOutline className="text-[#ff6f00] w-[15px] cursor-pointer" />
          </span>
          <span
            className={'text-[#ff6f00] w-[15px]'}
            onClick={() => setShowDetails(true)}
            title="Properties"
          >
            <FontAwesomeIcon icon={faEye} className="text-xs cursor-pointer" />
          </span>
        </Div>

        <Div className="rightside gap-2">
          <span
            className={'text-[#ff6f00] me-2'}
            style={{ minWidth: '0' }}
            onClick={() => setShowAnalytics(true)}
            title="Analytics"
          >
            <FontAwesomeIcon
              icon={faChartLine}
              className="text-[#ff6f00] text-xs cursor-pointer"
            />
          </span>
          <Badge
            className="rounded-[6px] text-[0.875rem] font-normal ps-3 pe-3 pt-0 pb-0 text-white 
                       bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[35px] leading-[35px] cursor-pointer"
            onClick={() => navigate('/billing')}
          >
            Upgrade
          </Badge>
          {/* <div className="dropdown">
            <button
              className="btn btn-link p-0 border-0"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <Image
                src="./assets/icons/Menu.svg"
                alt="menu"
                className="w-4 h-4"
              />
            </button>
            <ul className="dropdown-menu min-w-[220px] pt-0 pb-0 overflow-hidden">
              <li>
                <button
                  className="dropdown-item flex flex-row items-center gap-2 text-black p-[10px] text-sm"
                  type="button"
                  onClick={() => setShowMoveToWorkspace(true)}
                >
                  <Image
                    src="./assets/icons/Frame (8).svg"
                    alt="move"
                    className="w-[16px]"
                  />
                  Move to workspace
                </button>
              </li>
              <li>
                <button
                  className="dropdown-item flex flex-row items-center gap-2 text-black p-[10px] text-sm"
                  type="button"
                  onClick={() => setShowMoveToFolder(true)}
                >
                  <Image
                    src="./assets/icons/Frame (8).svg"
                    alt="move-to-folder"
                    className="w-[16px]"
                  />
                  Move to Folder
                </button>
              </li>
              <li>
                <button
                  className="dropdown-item flex flex-row items-center gap-2 text-black p-[10px] text-sm"
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Image
                    src="./assets/icons/Frame (9).svg"
                    alt="delete"
                    className="w-[16px]"
                  />
                  Delete
                </button>
              </li>
            </ul>
          </div> */}
          <Button
            variant="secondary"
            className={'d-flex align-items-center gap-1 flex-row'}
            onClick={handleEdit}
          >
            {/* <Image
              src="./assets/icons/preview-svgrepo-com 1.svg"
              className="edit w-[16px]"
            /> */}
            <VscOpenPreview />
            Preview
          </Button>
          <Button
            variant="primary"
            className={'d-flex align-items-center gap-1 flex-row'}
            onClick={() => setShareDemo(true)}
          >
            <GoShareAndroid />
            {/* <Image src="./assets/icons/Frame (20).svg" className="edit w-[16px]" />  */}
            Share
          </Button>
        </Div>
      </Div>

      <Div className="bodyEdit">
        <div className="top">
          {/* <Card
            className="Addcard"
            onClick={() => {
              setShowChapterProperties(true);
              setAddTitle(true);
            }}
          >
            <Image
              src="../assets/icons/add-square-svgrepo-com 1.svg"
              className="mainIMg"
            />
            <H4>Add title</H4>
          </Card> */}

          {demoStepsDetails &&
          demoStepsDetails.demoStep &&
          demoStepsDetails.demoStep.length > 0 ? (
            <>
              {demoStepsDetails.demoStep.map((item: any, index: number) => (
                <React.Fragment key={item.id}>
                  <Card className="AddImageCard">
                    <Checkbox
                      checked={checkedSteps[item.id] || false}
                      onChange={() => handleCheck(item.id, item)}
                      className="absolute top-0 left-0"
                    />
                    <Image
                      src={item.media_url}
                      onClick={() => handleCheck(item.id, item)}
                    />
                    <Dropdown>
                      <Dropdown.Toggle variant="success" id="dropdown-basic">
                        <Image src="../assets/icons/Group 287.svg" />
                      </Dropdown.Toggle>

                      <Dropdown.Menu>
                        <Dropdown.Item
                          onClick={() => {
                            const newVal = {
                              step_id: item.id,
                              demo_id: item.demo_id,
                              new_step_number: item.step_number,
                            };
                            dispatch(
                              FetchDuplicateImage(newVal, session.access_token)
                            );
                          }}
                        >
                          <Image src="../assets/icons/Frame (7).svg" />
                          Duplicate
                        </Dropdown.Item>
                        <Dropdown.Item
                          onClick={() => {
                            const newVal = {
                              step_id: item.id,
                              demo_id: item.demo_id,
                            };
                            dispatch(
                              FetchDeleteImage(newVal, session.access_token)
                            );
                          }}
                        >
                          <Image src="../assets/icons/Frame (9).svg" />
                          Delete
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </Card>
                  {/* Add + icon between slides, but not after the last slide */}
                  {index < demoStepsDetails.demoStep.length - 1 && (
                    <Image
                      src="../assets/icons/Group 284.svg"
                      className="sc-bRKDuR kAPwAh addImg"
                      onClick={handleShowSearch}
                    />
                  )}
                </React.Fragment>
              ))}
              {/* Add + icon at the end */}
              <Image
                src="../assets/icons/Group 284.svg"
                className="sc-bRKDuR kAPwAh addImg"
                onClick={handleShowSearch}
              />
            </>
          ) : (
            <></>
          )}
        </div>
        {/* <div className="bottom h-auto"> */}
        <div className="bottom">
          <Container className="h-full">
            <Row className="justify-content-center h-full">
              {AddTitle ? (
                checkType === 'Embed forms and apps' ? (
                  <Card className="border-1 border-[#CCCBC8] bg-[#fff] justify-center h-full rounded-[10px] flex flex-column align-items-center gap-0">
                    <H5 className={'text-[#000000] font-medium text-base'}>
                      {chapterProperties.embedSettings.url ||
                        'Embed forms and apps directly here'}
                    </H5>
                  </Card>
                ) : (
                  <Card className="border-1 border-[#CCCBC8] h-full rounded-[10px] flex flex-column align-items-strat gap-0">
                    <div
                      className="p-2 rounded-b-[10px] max-h-full w-full mainContent d-flex flex-column justify-content-center align-items-center"
                      style={{
                        backgroundImage: `url(https://media.istockphoto.com/id/1201361011/vector/futuristic-lowpoly-blue-butterfly-abstract-technology-background-artificial-intelligence-and.jpg?s=612x612&w=0&k=20&c=vnRq4ZwzzbQzdL-qNtm1PgB0Enxt9hbmvi1d9VQbsvU=)`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        width: '100%',
                        height: 'auto',
                        aspectRatio:
                          demoStepsDetails?.demoStep?.[0]?.screen_width &&
                          demoStepsDetails?.demoStep?.[0]?.screen_height
                            ? `${demoStepsDetails.demoStep[0].screen_width}/${demoStepsDetails.demoStep[0].screen_height}`
                            : 'auto',
                      }}
                    >
                      <div className="bg-[#717171] rounded-[4px] w-[70%] p-2 mb-2 d-flex justify-content-center align-items-center ">
                        <TextInput
                          placeholder="Text"
                          value={titleText}
                          onChange={(e) => setTitleText(e.target.value)}
                          className="text-white !text-2xl font-medium bg-transparent border-0 w-full text-center placeholder:text-white placeholder:text-base"
                        />
                      </div>
                      <div className="bg-[#717171] rounded-[4px] w-[70%] mb-3 d-flex justify-content-center align-items-center ">
                        <TextInput
                          placeholder="Text"
                          value={subtitleText}
                          onChange={(e) => setSubtitleText(e.target.value)}
                          className="text-white !text-xl font-medium bg-transparent border-0 w-full text-center placeholder:text-white placeholder:text-base"
                        />
                      </div>
                      {checkType === 'Link' && (
                        <>
                          <button
                            className={
                              'd-flex flex-row gap-2 align-items-center mb-2 p-2 rounded-[4px]'
                            }
                            style={{
                              backgroundColor: `rgba(${linkColors.backgroundColor.r}, ${linkColors.backgroundColor.g}, ${linkColors.backgroundColor.b}, 1)`,
                              color: `rgba(${linkColors.textColor.r}, ${linkColors.textColor.g}, ${linkColors.textColor.b}, 1)`,
                            }}
                          >
                            {chapterProperties.linkSettings.buttonName ||
                              'Get Started'}
                            <Image src="../assets/icons/edit-svgrepo-com 11.svg" />
                          </button>
                          <button className="bg-[#717171] border-1 border-dashed border-[#FFFFFF] text-base font-normal text-white px-4 py-2 rounded-[4px]">
                            Add Button
                          </button>
                        </>
                      )}
                      {checkType === 'Password protected' && (
                        <div className="relative w-[50%]">
                          <TextInput
                            placeholder="Enter your password"
                            type="password"
                            value={chapterProperties.passwordSettings.password}
                            onChange={(e) =>
                              handleInputChange(
                                'password',
                                'password',
                                e.target.value
                              )
                            }
                          />
                          <button
                            className="absolute top-[1px] right-[1px] p-2 rounded-[4px]"
                            style={{
                              backgroundColor: `rgba(${passwordColors.backgroundColor.r}, ${passwordColors.backgroundColor.g}, ${passwordColors.backgroundColor.b}, 1)`,
                              color: `rgba(${passwordColors.textColor.r}, ${passwordColors.textColor.g}, ${passwordColors.textColor.b}, 1)`,
                            }}
                          >
                            {chapterProperties.passwordSettings.buttonName ||
                              'Button Name'}
                          </button>
                        </div>
                      )}
                      {checkType === 'Collect email' && (
                        <div className="relative w-[50%]">
                          <TextInput
                            placeholder="Enter Your Email"
                            value={chapterProperties.emailSettings.email}
                            onChange={(e) =>
                              handleInputChange(
                                'email',
                                'email',
                                e.target.value
                              )
                            }
                          />
                          <button
                            className="absolute top-[1px] right-[1px] p-2 rounded-[4px]"
                            style={{
                              backgroundColor: `rgba(${emailColors.backgroundColor.r}, ${emailColors.backgroundColor.g}, ${emailColors.backgroundColor.b}, 1)`,
                              color: `rgba(${emailColors.textColor.r}, ${emailColors.textColor.g},${emailColors.textColor.b}, 1)`,
                            }}
                          >
                            {chapterProperties.emailSettings.buttonName ||
                              'Button Name'}
                          </button>
                        </div>
                      )}
                    </div>
                  </Card>
                )
              ) : (
                <Hotspot
                  activeImg={activeImg}
                  stepActive={stepActive}
                  stepID={checkedStepsID}
                  demoID={demoStepsDetails ? demoStepsDetails.demo.id : ''}
                  properties={{
                    style: 'Pointer',
                    text: '',
                    backgroundColor: selectedBackColor,
                    textColor: selectedTextColor,
                    destinationStep: '',
                    position:
                      stepActive && stepHotspotSettings[stepActive.id]
                        ? stepHotspotSettings[stepActive.id].position
                        : stepActive?.position || 'Top',
                  }}
                  isBlurMode={isBlurMode}
                  blurRegions={blurRegions}
                  onBlurRegionChange={handleBlurRegionChange}
                  isHotspotPropertiesOpen={showHospotProperties}
                  onPositionChange={(updatedStep) => {
                    if (stepActive && updatedStep.position) {
                      updateStepHotspotSetting(stepActive.id, {
                        position: updatedStep.position,
                      });
                      updateHotspotProperties({
                        position: updatedStep.position,
                      });
                    }
                  }}
                  onEditElementContent={(currentElementContent) => {
                    handleEditElementContent(currentElementContent);
                  }}
                  onOpenHotspotProperties={() => {
                    handleOpenHotspotProperties();
                  }}
                />
              )}
              <div>
                {showHospotProperties &&
                !showChapterProperties &&
                !showUploadLibraryProperties ? (
                  <Offcanvas
                    show={showHospotProperties}
                    onHide={() => setShowHospotProperties(false)}
                    placement="end"
                    backdrop={false}
                  >
                    <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
                      <span onClick={() => setShowHospotProperties(false)}>
                        <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
                      </span>
                      Hotspot Properties
                    </H4>
                    <div className="w-full h-full p-3">
                      <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
                        {/* Hotspot text */}
                        <div className="mb-3 w-full">
                          <H4 className="text-base font-medium text-[#000000] mb-1">
                            Hotspot text
                          </H4>
                          <textarea
                            className="w-full h-[100px] border-1 border-[#CCCBC8] rounded-[4px] p-2 text-sm font-normal text-[#000000]"
                            placeholder="Great choice! Now, enter a tagline for your logo."
                            value={currentElementContent}
                            onChange={(e) =>
                              setCurrentElementContent(e.target.value)
                            }
                          />
                        </div>

                        {/* Color pickers */}
                        <div className="w-full mb-3">
                          <div className="d-flex flex-row justify-content-between gap-3">
                            <div className="d-flex flex-column align-items-start gap-1">
                              <H4 className="text-base font-medium text-[#000000] mb-1">
                                Background Colour
                              </H4>
                              <FeatureGate id="demo_edit_hotspot_background_color">
                                {(isEnabled: boolean) => (
                                  <ColorPicker
                                    disabled={!isEnabled}
                                    value={selectedBackColor}
                                    onColorChange={handleBackColorChange}
                                  />
                                )}
                              </FeatureGate>
                            </div>
                            <div className="d-flex flex-column align-items-start gap-1">
                              <H4 className="text-base font-medium text-[#000000] mb-1">
                                Text Colour
                              </H4>
                              <FeatureGate id="demo_edit_hotspot_text_color">
                                {(isEnabled: boolean) => (
                                  <ColorPicker
                                    disabled={!isEnabled}
                                    value={selectedTextColor}
                                    onColorChange={handleTextColorChange}
                                  />
                                )}
                              </FeatureGate>
                            </div>
                          </div>
                        </div>

                        <div className="mb-3 w-full">
                          <H4 className="text-base font-medium text-[#000000] mb-1">
                            Position
                          </H4>
                          <div className="flex flex-row justify-between gap-2 w-full">
                            <Button
                              variant={
                                stepActive &&
                                stepHotspotSettings[stepActive.id]?.position ===
                                  'Top'
                                  ? 'purpule'
                                  : 'white'
                              }
                              className="flex-1 !min-w-[80px]"
                              onClick={() => handlePositionChange('Top')}
                            >
                              Top
                            </Button>
                            <Button
                              variant={
                                stepActive &&
                                stepHotspotSettings[stepActive.id]?.position ===
                                  'Right'
                                  ? 'purpule'
                                  : 'white'
                              }
                              className="flex-1 !min-w-[80px]"
                              onClick={() => handlePositionChange('Right')}
                            >
                              Right
                            </Button>
                            <Button
                              variant={
                                stepActive &&
                                stepHotspotSettings[stepActive.id]?.position ===
                                  'Bottom'
                                  ? 'purpule'
                                  : 'white'
                              }
                              className="flex-1 !min-w-[80px]"
                              onClick={() => handlePositionChange('Bottom')}
                            >
                              Bottom
                            </Button>
                            <Button
                              variant={
                                stepActive &&
                                stepHotspotSettings[stepActive.id]?.position ===
                                  'Left'
                                  ? 'purpule'
                                  : 'white'
                              }
                              className="flex-1 !min-w-[80px]"
                              onClick={() => handlePositionChange('Left')}
                            >
                              Left
                            </Button>
                          </div>
                        </div>

                        {/* Enable Hotspot */}
                        <FeatureGate id="demo_edit_enable_hotspot">
                          {(isEnabled: boolean) => (
                            <div className="mb-3 w-full ">
                              <H4 className="text-base font-medium text-[#000000] mb-1">
                                Enable Hotspot
                              </H4>
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  checked={
                                    stepActive
                                      ? stepHotspotSettings[stepActive.id]
                                          ?.enabled ?? true
                                      : true
                                  }
                                  onChange={(e) =>
                                    handleHotspotEnabledChange(e.target.checked)
                                  }
                                  className="mr-2 w-4 h-4 disabled:opacity-50 disabled:cursor-not-allowed"
                                  disabled={!isEnabled}
                                />
                                <span className="text-sm">
                                  {stepActive &&
                                  stepHotspotSettings[stepActive.id]?.enabled
                                    ? 'Enabled'
                                    : 'Disabled'}
                                </span>
                              </div>
                            </div>
                          )}
                        </FeatureGate>
                        <FeatureGate id="demo_edit_hotspot_save">
                          {(isEnabled: boolean) => (
                            <div className="mb-3 d-flex flex-row justify-between align-items-center w-full disabled:opacity-50 disabled:cursor-not-allowed">
                              <div className="d-flex flex-row align-items-center gap-2">
                                <Button
                                  variant="white"
                                  width="auto"
                                  className="!w-[80px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-gray-100 hover:shadow-md transition-all duration-200 ease-in-out"
                                  onClick={() => setShowHospotProperties(false)}
                                >
                                  Cancel
                                </Button>
                                {!isEnabled ? (
                                  <Badge
                                    className="rounded-[6px] text-[0.875rem] font-normal ps-3 pe-3 pt-0 pb-0 text-white bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[35px] leading-[35px] cursor-pointer"
                                    onClick={() => navigate('/billing')}
                                  >
                                    Upgrade
                                  </Badge>
                                ) : (
                                  <Button
                                    variant="purpule"
                                    width="auto"
                                    className="!w-[70px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-purple-700 hover:shadow-md hover:scale-105 transition-all duration-200 ease-in-out"
                                    onClick={async () => {
                                      setShowHospotProperties(false);
                                      const formattedData = {
                                        background_color: `rgba(${selectedBackColor.r},${selectedBackColor.g},${selectedBackColor.b},${selectedBackColor.a})`,
                                        text_color: `rgba(${selectedTextColor.r},${selectedTextColor.g},${selectedTextColor.b},${selectedTextColor.a})`,
                                        showNavigation:
                                          initialValues.showNavigation,
                                        showText: initialValues.showText,
                                        hotspotTransparency: Number(
                                          initialValues.hotspotTransparency
                                        ),
                                      };
                                      await dispatch(
                                        updateDemoSteptHospot(
                                          session.access_token,
                                          formattedData,
                                          stepActive.demo_id
                                        )
                                      );

                                      // Get current step settings
                                      const currentSettings =
                                        stepHotspotSettings[stepActive.id];

                                      await dispatch(
                                        updateStepCoordinates(
                                          {
                                            stepId: stepActive.id,
                                            demo_id: stepActive.demo_id,
                                            elementContent:
                                              currentElementContent,
                                            position: currentSettings.position,
                                            is_hotspot_enabled:
                                              currentSettings.enabled,
                                            xcoordinate: stepActive.xcoordinate,
                                            ycoordinate: stepActive.ycoordinate,
                                          },
                                          stepActive.demo_id,
                                          session.access_token
                                        )
                                      );

                                      await dispatch(
                                        FetchDemoByStep(
                                          demoStepsDetails.demo.id,
                                          session.access_token
                                        )
                                      );
                                    }}
                                    disabled={!isEnabled}
                                  >
                                    Save
                                  </Button>
                                )}
                              </div>
                            </div>
                          )}
                        </FeatureGate>
                      </Card>
                    </div>
                  </Offcanvas>
                ) : showChapterProperties &&
                  !showHospotProperties &&
                  !showUploadLibraryProperties ? (
                  <Offcanvas
                    show={showChapterProperties}
                    onHide={() => setShowChapterProperties(false)}
                    placement="end"
                    backdrop={false}
                  >
                    <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
                      {/* <Image
                        src="../assets/icons/backBtn.svg"
                        className="cursor-pointer"
                        onClick={() => {
                          setShowChapterProperties(false);
                          setAddTitle(false);
                        }}
                      /> */}
                      <span
                        className="cursor-pointer"
                        onClick={() => {
                          setShowChapterProperties(false);
                          setAddTitle(false);
                        }}
                      >
                        <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
                      </span>
                      Chapter Properties
                    </H4>
                    <div className="w-full h-full p-3">
                      <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
                        <div className="mb-3 w-full">
                          <H4 className="text-base font-medium text-[#000000] mb-1">
                            Theme
                          </H4>
                          <div className="d-flex flex-row align-items-center justify-content-between w-full">
                            <Image
                              src="../assets/icons/Group 1947.svg"
                              className={
                                theme === 'black'
                                  ? 'rounded-[15px] border-2 border-[#9D4EDD] h-20'
                                  : ''
                              }
                              onClick={() => setTheme('black')}
                            />
                            <Image
                              src="../assets/icons/Group 1959.svg"
                              className={
                                theme === 'white'
                                  ? 'rounded-[15px] border-2 border-[#9D4EDD] h-20'
                                  : ''
                              }
                              onClick={() => setTheme('white')}
                            />
                          </div>
                          <H4 className="text-base font-medium text-[#000000] mb-1 mt-3">
                            Type
                          </H4>
                          <div className="d-flex flex-row align-items-center gap-2 mb-2">
                            <Checkbox
                              type="radio"
                              name="Type"
                              id="Link"
                              checked={checkType === 'Link'}
                              onChange={() => setCheckType('Link')}
                            />
                            <H5
                              className="text-base text-[#000000] text-normal"
                              htmlFor="Link"
                            >
                              Link
                            </H5>
                          </div>
                          <div className="d-flex flex-row align-items-center gap-2 mb-2">
                            <Checkbox
                              type="radio"
                              name="Type"
                              id="Collect email"
                              checked={checkType === 'Collect email'}
                              onChange={() => setCheckType('Collect email')}
                            />
                            <H5
                              className="text-base text-[#000000] text-normal"
                              htmlFor="Collect email"
                            >
                              Collect email
                            </H5>
                          </div>
                          <div className="d-flex flex-row align-items-center gap-2 mb-2">
                            <Checkbox
                              type="radio"
                              name="Type"
                              id="Password protected"
                              checked={checkType === 'Password protected'}
                              onChange={() =>
                                setCheckType('Password protected')
                              }
                            />
                            <H5
                              className="text-base text-[#000000] text-normal"
                              htmlFor="Password protected"
                            >
                              Password protected
                            </H5>
                          </div>
                          {/* <div className="d-flex flex-row align-items-center gap-2 mb-3">
                            <Checkbox
                              type="radio"
                              name="Type"
                              id="Embed forms and apps"
                              checked={checkType === 'Embed forms and apps'}
                              onChange={() =>
                                setCheckType('Embed forms and apps')
                              }
                            />
                            <H5
                              className="text-base text-[#000000] text-normal"
                              htmlFor="Embed forms and apps"
                            >
                              Embed forms and apps
                            </H5>
                          </div> */}
                          <H4 className="text-base font-medium text-[#000000] mb-1">
                            {checkType === 'Link'
                              ? 'Link settings'
                              : checkType === 'Password protected'
                              ? 'Password settings'
                              : checkType === 'Embed forms and apps'
                              ? 'Embed settings'
                              : 'Email settings'}
                          </H4>
                          {checkType === 'Link' && (
                            <Card className="border-1 border-[#CCCBC8] rounded-[10px] w-full p-3 d-flex flex-col align-items-start">
                              <div className="d-flex flex-row align-items-start gap-2 mb-3 w-full">
                                <H5 className="text-base text-[#000000] text-normal">
                                  Link button to:
                                </H5>
                              </div>
                              <div className="d-flex flex-col align-items-start gap-2 mb-3 w-full">
                                <TextInput
                                  placeholder="https://happydemo.com"
                                  value={chapterProperties.linkSettings.url}
                                  onChange={(e) =>
                                    handleInputChange(
                                      'link',
                                      'url',
                                      e.target.value
                                    )
                                  }
                                />
                                <TextInput
                                  placeholder="Button name"
                                  value={
                                    chapterProperties.linkSettings.buttonName
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'link',
                                      'buttonName',
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                              <div className="d-flex flex-row align-items-center justify-content-between gap-2 mb-3 w-full">
                                <H5 className="text-base text-[#000000] text-normal">
                                  Animation
                                </H5>
                                <Select
                                  options={[
                                    { value: 'none', label: 'None' },
                                    { value: 'fade', label: 'Fade' },
                                    { value: 'slide', label: 'Slide' },
                                    { value: 'bounce', label: 'Bounce' },
                                    { value: 'zoom', label: 'Zoom' },
                                    { value: 'flip', label: 'Flip' },
                                    { value: 'pulse', label: 'Pulse' },
                                    { value: 'shake', label: 'Shake' },
                                  ]}
                                  value={
                                    chapterProperties.linkSettings.animation
                                  }
                                  onChange={(value) =>
                                    handleInputChange(
                                      'link',
                                      'animation',
                                      value
                                    )
                                  }
                                />
                              </div>
                              <div className="d-flex flex-row justify-content-between gap-3 mb-3 w-full">
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Background Colour
                                  </H4>
                                  <ColorPicker
                                    value={linkColors.backgroundColor}
                                    onColorChange={
                                      handleBackColorcheckTypeChange
                                    }
                                  />
                                </div>
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Text Colour
                                  </H4>
                                  <ColorPicker
                                    value={linkColors.textColor}
                                    onColorChange={
                                      handleTextColorcheckTypeChange
                                    }
                                  />
                                </div>
                              </div>
                              <div className="d-flex flex-row align-items-start gap-2 mb-2 w-full">
                                <Checkbox
                                  type="checkbox"
                                  checked={
                                    chapterProperties.linkSettings.openInNewTab
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'link',
                                      'openInNewTab',
                                      e.target.checked
                                    )
                                  }
                                  className="mt-0"
                                />
                                <H5 className="text-base text-[#000000] text-normal">
                                  Open URL in new tab
                                </H5>
                              </div>
                            </Card>
                          )}
                          {checkType === 'Collect email' && (
                            <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
                              <div className="d-flex flex-row align-items-start gap-2 mb-3">
                                <Checkbox
                                  type="checkbox"
                                  className="mt-0"
                                  checked={
                                    chapterProperties.emailSettings
                                      .allowBusinessOnly
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'email',
                                      'allowBusinessOnly',
                                      e.target.checked
                                    )
                                  }
                                />
                                <H5 className="text-base text-[#000000] text-normal">
                                  Allow only business email addresses
                                </H5>
                              </div>
                              <div className="d-flex flex-row align-items-start gap-2 mb-3">
                                <Checkbox
                                  type="checkbox"
                                  className="mt-0"
                                  checked={
                                    chapterProperties.emailSettings.allowSkip
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'email',
                                      'allowSkip',
                                      e.target.checked
                                    )
                                  }
                                />
                                <H5 className="text-base text-[#000000] text-normal">
                                  Allow viewers to skip the email
                                </H5>
                              </div>
                              <div className="d-flex flex-row align-items-center gap-2 mb-3">
                                <TextInput
                                  placeholder="Button name"
                                  value={
                                    chapterProperties.emailSettings.buttonName
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'email',
                                      'buttonName',
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                              <div className="d-flex flex-row justify-content-between gap-3">
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Background Colour
                                  </H4>
                                  <ColorPicker
                                    value={emailColors.backgroundColor}
                                    onColorChange={
                                      handleBackColorcheckTypeChange
                                    }
                                  />
                                </div>
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Text Colour
                                  </H4>
                                  <ColorPicker
                                    value={emailColors.textColor}
                                    onColorChange={
                                      handleTextColorcheckTypeChange
                                    }
                                  />
                                </div>
                              </div>
                            </Card>
                          )}
                          {checkType === 'Password protected' && (
                            <Card className="border-1 border-[#CCCBC8] rounded-[10px] w-full p-3 d-flex flex-col align-items-start">
                              <div className="d-flex flex-row align-items-start gap-2 mb-3 w-full">
                                <H5 className="text-base text-[#000000] text-normal">
                                  Password
                                </H5>
                              </div>
                              <div className="d-flex flex-col align-items-start gap-2 mb-3 w-full">
                                <TextInput
                                  placeholder="Enter your password"
                                  type="password"
                                  value={
                                    chapterProperties.passwordSettings.password
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'password',
                                      'password',
                                      e.target.value
                                    )
                                  }
                                />
                                <TextInput
                                  placeholder="Button name"
                                  value={
                                    chapterProperties.passwordSettings
                                      .buttonName
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      'password',
                                      'buttonName',
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                              <div className="d-flex flex-row justify-content-between gap-3 mb-3 w-full">
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Background Colour
                                  </H4>
                                  <ColorPicker
                                    value={passwordColors.backgroundColor}
                                    onColorChange={
                                      handleBackColorcheckTypeChange
                                    }
                                  />
                                </div>
                                <div className="d-flex flex-column align-items-start gap-1">
                                  <H4 className="text-base font-medium text-[#000000] mb-1">
                                    Text Colour
                                  </H4>
                                  <ColorPicker
                                    value={passwordColors.textColor}
                                    onColorChange={
                                      handleTextColorcheckTypeChange
                                    }
                                  />
                                </div>
                              </div>
                            </Card>
                          )}
                          {checkType === 'Embed forms and apps' && (
                            <Card className="border-1 border-[#CCCBC8] rounded-[10px] w-full p-3 d-flex flex-col align-items-start">
                              <div className="d-flex flex-row align-items-start gap-2 mb-3 w-full">
                                <H5 className="text-base text-[#000000] text-normal">
                                  Embed URL
                                </H5>
                              </div>
                              <div className="d-flex flex-col align-items-start gap-2 mb-3 w-full">
                                <TextInput
                                  placeholder="https://happydemo.com"
                                  value={chapterProperties.embedSettings.url}
                                  onChange={(e) =>
                                    handleInputChange(
                                      'embed',
                                      'url',
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            </Card>
                          )}
                          <div className="mt-3 mb-3 d-flex flex-row justify-between align-items-center w-full">
                            <Image
                              src="../assets/icons/delete12.svg"
                              className="cursor-pointer"
                            />
                            <div className="d-flex flex-row align-items-center gap-2">
                              <Button
                                variant="white"
                                width="auto"
                                className="!w-[80px] !h-[30px] !leading-[10px] !text-sm !font-normal"
                              >
                                Cancel
                              </Button>
                              <Button
                                variant="purpule"
                                width="auto"
                                className="!w-[70px] !h-[30px] !leading-[10px] !text-sm !font-normal"
                                onClick={handleSaveChapterProperties}
                              >
                                Save
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </Offcanvas>
                ) : !showChapterProperties &&
                  !showHospotProperties &&
                  showUploadLibraryProperties ? (
                  <Modal
                    show={showUploadLibraryProperties}
                    centered
                    className={styles['ValidateModal']}
                    size="xl"
                    scroll={true}
                    style={{ zIndex: 999999 }}
                  >
                    <Modal.Header className="d-flex justify-content-between align-items-center">
                      <H3 className="text-xl font-semibold ml-6 ">
                        {' '}
                        Images Library
                      </H3>
                      <Image
                        src="./assets/icons/Group 161.svg"
                        className="mx-2 hover:opacity-75 cursor-pointer"
                        onClick={() => setShowUploadLibraryProperties(false)}
                      />
                    </Modal.Header>
                    {/* <Nav activeKey={key} onSelect={handleNavSelect}>
                      <Nav.Item>
                        <Nav.Link eventKey="Images">
                          <span>Images</span>
                        </Nav.Link>
                      </Nav.Item>
                    </Nav> */}

                    <Modal.Body className="max-h-[60vh] overflow-y-auto">
                      {key === 'Images' && (
                        <div className="imagesDiv">
                          {uploadLibraryLoading ? (
                            <div className="flex justify-center items-center min-h-[200px]">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                          ) : uploadLibraryError ? (
                            <div className="text-red-500 text-center py-4">
                              {uploadLibraryError.message ||
                                'Failed to load images'}
                            </div>
                          ) : uploadLibraryResponse?.demo?.demos?.length > 0 ? (
                            <div className="p-4">
                              {uploadLibraryResponse.demo.demos.map(
                                (demoItem: any, index: any) => (
                                  <div key={index} className="mb-8">
                                    <div className="flex items-center mb-4">
                                      <H4 className="text-lg font-semibold text-gray-800">
                                        {demoItem.title}
                                      </H4>
                                      <div className="ml-2 px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                                        {demoItem.demo.title || 'No Title'}
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-4 gap-4">
                                      {demoItem.steps.map(
                                        (step: any) =>
                                          step.media_url && (
                                            <div
                                              key={step.id}
                                              className={`relative group ${
                                                selectedImage?.id === step.id
                                                  ? 'ring-2 ring-slate-500'
                                                  : ''
                                              }`}
                                            >
                                              <Image
                                                src={step.media_url}
                                                alt={`${demoItem.title} - Step ${step.step_number}`}
                                                className="w-full h-48 object-cover rounded-lg cursor-pointer border border-slate-200 hover:opacity-75 transition-opacity"
                                                onClick={() =>
                                                  setSelectedImage(step)
                                                }
                                              />
                                              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
                                                {/* <div className="font-medium mb-1">{demoItem.demo.title}</div> */}
                                                <div className="text-xs opacity-75">
                                                  Step {step.step_number}
                                                </div>
                                              </div>
                                            </div>
                                          )
                                      )}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <div className="text-center py-4 text-gray-500">
                              No images found in library
                            </div>
                          )}
                        </div>
                      )}
                    </Modal.Body>
                    <Modal.Footer>
                      <Button
                        width="auto"
                        variant="secondary"
                        onClick={() => {
                          setSelectedImage(null);
                          setShowUploadLibraryProperties(false);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        width="auto"
                        variant="primary"
                        disabled={!selectedImage}
                        onClick={async () => {
                          if (selectedImage && demoStepsDetails) {
                            try {
                              const newStepData = {
                                demo_id: demoStepsDetails.demo.id,
                                step_id: Object.keys(checkedSteps)[0],
                                media_id: selectedImage.media_id,
                                step_number:
                                  checkedSteps[checkedStepsID]?.step_number + 1,
                              };
                              await dispatch(
                                uploadDemoImage(
                                  newStepData,
                                  session.access_token
                                )
                              );
                              await dispatch(
                                FetchDemoByStep(
                                  demoStepsDetails.demo.id,
                                  session.access_token
                                )
                              );

                              toast({
                                variant: 'default',
                                title: 'Image added successfully',
                                duration: 2000
                              });

                              setShowUploadLibraryProperties(false);
                            } catch (error) {
                              console.error('Error adding image:', error);
                              toast({
                                variant: 'destructive',
                                title: 'Failed to add image',
                                description: 'Please try again',
                                duration: 2000
                              });
                            }
                          }
                        }}
                      >
                        Add Image
                      </Button>
                    </Modal.Footer>
                  </Modal>
                ) : !showHospotProperties &&
                  !showChapterProperties &&
                  !showUploadLibraryProperties &&
                  !showVoiceoverProperties &&
                  showBlurProperties ? (
                  <Offcanvas
                    show={showBlurProperties}
                    onHide={() => setShowBlurProperties(false)}
                    placement="end"
                    backdrop={false}
                  >
                    <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
                      {/* <Image
                        src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                        className="cursor-pointer bg-orange-500 rounded-full"
                        onClick={() => setShowBlurProperties(false)}
                      /> */}
                      <span onClick={() => setShowBlurProperties(false)}>
                        <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
                      </span>
                      Blur Properties
                    </H4>
                    <div className="w-full h-full p-3">
                      <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
                        <div className="mb-3 w-full">
                          <H4 className="text-base font-medium text-[#000000] mb-1">
                            Blur Sensitive Information
                          </H4>
                          <p className="text-sm mb-4">
                            Click and drag to create blur regions over sensitive
                            information. Click a region to select it for
                            deletion. Click "Save Regions" to persist your
                            changes.
                          </p>

                          {isBlurMode && (
                            <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                              <p className="text-sm text-yellow-800 font-medium mb-1">
                                Keyboard Shortcuts:
                              </p>
                              <ul className="text-xs text-yellow-700 space-y-1">
                                <li>
                                  •{' '}
                                  <kbd
                                    className="px-1 py-0.5 bg-yellow-100 rounded text-xs"
                                    style={{
                                      backgroundColor:
                                        'rgb(249 115 22 / var(--tw-bg-opacity, 1))',
                                    }}
                                  >
                                    Delete
                                  </kbd>{' '}
                                  or{' '}
                                  <kbd
                                    className="px-1 py-0.5 bg-yellow-100 rounded text-xs"
                                    style={{
                                      backgroundColor:
                                        'rgb(249 115 22 / var(--tw-bg-opacity, 1))',
                                    }}
                                  >
                                    Backspace
                                  </kbd>
                                  : Delete selected region
                                </li>
                                <li>
                                  •{' '}
                                  <kbd
                                    className="px-1 py-0.5 bg-yellow-100 rounded text-xs"
                                    style={{
                                      backgroundColor:
                                        'rgb(249 115 22 / var(--tw-bg-opacity, 1))',
                                    }}
                                  >
                                    Escape
                                  </kbd>
                                  : Deselect region
                                </li>
                              </ul>
                            </div>
                          )}

                          {blurRegions.length > 0 && (
                            <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
                              <p className="text-sm text-blue-800">
                                {blurRegions.length} blur region
                                {blurRegions.length !== 1 ? 's' : ''} found for
                                this step.
                              </p>
                              <p className="text-xs text-blue-600 mt-1">
                                These regions will be preserved when you save
                                and return later.
                              </p>
                              <p className="text-xs text-blue-600 mt-1">
                                Click on a region to select it, then click the ×
                                button or press Delete to remove it.
                              </p>
                            </div>
                          )}

                          {isBlurMode ? (
                            <div className="flex gap-2 mb-4">
                              <Button
                                variant="white"
                                className="!w-[80px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-purple-700 hover:shadow-md hover:scale-105 transition-all duration-200 ease-in-out"
                                width="auto"
                                onClick={() => {
                                  setIsBlurMode(false);
                                  if (demoStepsDetails?.blur) {
                                    const currentStepBlurRegions =
                                      demoStepsDetails.blur
                                        .filter(
                                          (region: any) =>
                                            region.step_id === stepActive?.id &&
                                            region.x_coordinate !== null &&
                                            region.y_coordinate !== null
                                        )
                                        .map((region: any, index: number) => ({
                                          ...region,
                                          id:
                                            region.id || `blur-region-${index}`,
                                          width: Math.abs(region.width || 0),
                                          height: Math.abs(region.height || 0),
                                        }));
                                    setBlurRegions(currentStepBlurRegions);
                                  } else {
                                    setBlurRegions([]);
                                  }
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                variant="purpule"
                                className="!w-[140px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-purple-700 hover:shadow-md hover:scale-105 transition-all duration-200 ease-in-out"
                                width="auto"
                                onClick={handleSaveBlurRegions}
                              >
                                Save Regions
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="purpule"
                              width="auto"
                              onClick={() => setIsBlurMode(true)}
                            >
                              {blurRegions.length > 0
                                ? 'Edit Blur Regions'
                                : 'Start Adding Blur Regions'}
                            </Button>
                          )}
                        </div>
                      </Card>
                    </div>
                  </Offcanvas>
                ) : !showHospotProperties &&
                  !showChapterProperties &&
                  !showUploadLibraryProperties &&
                  showVoiceoverProperties ? (
                  <Offcanvas
                    show={showVoiceoverProperties}
                    placement="end"
                    backdrop={false}
                  >
                    <div className="text-base font-medium text-[#FFFFFF] justify-between !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
                      <H4 className="text-base font-medium text-[#FFFFFF] d-flex flex-row align-items-center gap-2 cursor-pointer">
                        {/* <Image
                          src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                          className="cursor-pointer rounded-full bg-orange-500"
                          onClick={() => {
                            setShowVoiceoverProperties(false);
                            setAddTitle(false);
                          }}
                        /> */}
                        <span
                          onClick={() => {
                            setShowVoiceoverProperties(false);
                            setAddTitle(false);
                          }}
                        >
                          <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
                        </span>
                        VoiceOver Properties
                      </H4>
                    </div>
                    <Offcanvas.Body>
                      <div className="mb-3">
                        {steps.map((step, index) => (
                          <div
                            key={index}
                            className="mb-4 p-3 w-full relative rounded-[8px] bg-white border !border-[#CCCBC8]"
                          >
                            <p
                              className="border !border-[#ff6d00] z-[2] absolute -top-[10px] left-4 px-[10px] py-0 rounded-[4px] font-semibold text-[#000] bg-white"
                              style={{
                                background:
                                  'linear-gradient(180deg,rgba(255,109,0,.1),rgba(249,208,69,.07))',
                              }}
                            >
                              Step {index + 1}
                            </p>

                            <div
                              className="absolute right-5 top-3 cursor-pointer"
                              onClick={() => handlePlayAudio(index)}
                            >
                              {getPlayButtonIcon(index)}
                            </div>

                            <Form.Group className="mb-2">
                              <Form.Label>Select Voice</Form.Label>
                              <Form.Select
                                value={
                                  selectedVoices[
                                    demoStepsDetails.demoStep[index]?.id
                                  ] || 'Joanna'
                                }
                                onChange={(e) => {
                                  const stepId =
                                    demoStepsDetails.demoStep[index]?.id;
                                  handleVoiceChange(stepId, e.target.value);
                                }}
                              >
                                <option value="Joanna">Joanna (US)</option>
                                <option value="Matthew">Matthew (US)</option>
                                <option value="Justin">Justin (US)</option>
                                <option value="Joey">Joey (US)</option>
                              </Form.Select>
                            </Form.Group>

                            <div className="relative">
                              <textarea
                                className="w-full h-[100px] border-1 border-[#CCCBC8] rounded-[4px] p-2 text-sm font-normal text-[#000000] pr-20"
                                value={step}
                                onChange={(e) =>
                                  updateStep(index, e.target.value)
                                }
                                placeholder={`Step ${index + 1}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex justify-content-between">
                        <Button
                          className="!w-[80px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-gray-100 hover:shadow-md transition-all duration-200 ease-in-out"
                          variant="white"
                          onClick={() => setShowVoiceoverProperties(false)}
                        >
                          Cancel
                        </Button>

                        {isVoiceoverQuotaExceeded ? (
                          <Badge
                            className="rounded-[6px] text-[0.875rem] font-normal ps-3 pe-3 pt-0 pb-0 text-white bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[35px] leading-[35px] cursor-pointer"
                            onClick={() => navigate('/billing')}
                          >
                            Upgrade
                          </Badge>
                        ) : (
                          <Button
                            variant="purpule"
                            className="!w-[70px] !h-[40px] !leading-[10px] !text-sm !font-normal hover:bg-purple-700 hover:shadow-md hover:scale-105 transition-all duration-200 ease-in-out"
                            onClick={async () => {
                              try {
                                const finalData = demoStepsDetails.demoStep.map(
                                  (step: any, index: any) => ({
                                    stepId: step.id,
                                    audioUrl: audioUrls[step.id] || null,
                                    audioDuration:
                                      audioDurations[step.id] || null,
                                    elementContent:
                                      textArray[step.id] ||
                                      steps[index] ||
                                      step.element_content ||
                                      '',
                                    voiceId:
                                      selectedVoices[step.id] || 'Joanna',
                                  })
                                );

                                await dispatch(
                                  saveFinalAudio(
                                    demoStepsDetails.demo.id,
                                    finalData,
                                    session.access_token
                                  )
                                );

                                toast({
                                  variant: 'default',
                                  title: 'Audio saved successfully',
                                  duration: 2000
                                });

                                await dispatch(
                                  FetchDemoByStep(
                                    demoStepsDetails.demo.id,
                                    session.access_token
                                  )
                                );
                                setShowVoiceoverProperties(false);
                              } catch (error) {
                                console.error(
                                  'Error saving audio data:',
                                  error
                                );
                                toast({
                                  variant: 'destructive',
                                  title: 'Failed to save Audio Data',
                                  description: 'Please try again',
                                  duration: 2000
                                });
                              }
                            }}
                          >
                            Save
                          </Button>
                        )}
                      </div>
                    </Offcanvas.Body>
                  </Offcanvas>
                ) : (
                  <nav className="fixed bottom-0 left-0 mx-auto bg-gradient-to-t from-[#FFF1E6] to-white border-t border-[#CCCBC8] p-4 right-[300px]">
                    <div className="flex flex-wrap justify-around items-center gap-2 max-w-screen-xl mx-auto">
                      <FeatureGate id="demo_edit_hotspot">
                        {(isEnabled: boolean) => (
                          <button
                            className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                              !isEnabled ? 'opacity-50 cursor-pointer' : ''
                            }`}
                            onClick={() => {
                              if (isEnabled) {
                                setShowHospotProperties(true);
                              } else {
                                // navigate to billing
                                navigate('/billing');
                              }
                            }}
                          >
                            <Image
                              src="../assets/icons/Frame@2x.svg"
                              alt="Hotspot"
                            />
                            <H4 className="text-sm font-medium text-[#000000]">
                              Hotspot
                            </H4>
                          </button>
                        )}
                      </FeatureGate>
                      <FeatureGate id="demo_edit_upload">
                        {(isEnabled: boolean) => (
                          <button
                            className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                              !isEnabled ? 'opacity-50 cursor-pointer' : ''
                            }`}
                            onClick={() => {
                              if (isEnabled) {
                                setShowUploadLibraryProperties(true);
                              } else {
                                navigate('/billing');
                              }
                            }}
                          >
                            <Image
                              src="../assets/icons/FrameNew.svg"
                              alt="Upload"
                            />
                            <H4 className="text-sm font-medium text-[#000000]">
                              Upload
                            </H4>
                          </button>
                        )}
                      </FeatureGate>
                      <FeatureGate id="demo_edit_blur">
                        {(isEnabled: boolean) => (
                          <button
                            className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                              !isEnabled ? 'opacity-50 cursor-pointer' : ''
                            }`}
                            onClick={() => {
                              if (isEnabled) {
                                setShowBlurProperties(true);
                              } else {
                                navigate('/billing');
                              }
                            }}
                          >
                            <Image
                              src="../assets/icons/FrameNew1.svg"
                              alt="Blur"
                            />
                            <H4 className="text-sm font-medium text-[#000000]">
                              Blur
                            </H4>
                          </button>
                        )}
                      </FeatureGate>
                      {/* <FeatureGate id="voiceover_credits">
                        {(isEnabled: boolean) => ( */}
                      <button
                        className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                          !isVoiceAllowed ? 'opacity-50 cursor-pointer' : ''
                        }`}
                        onClick={() => {
                          if (isVoiceAllowed) {
                            setShowVoiceoverProperties(true);
                          } else {
                            navigate('/billing');
                          }
                        }}
                      >
                        <Image
                          src="../assets/icons/FrameNew2.svg"
                          alt="Voiceover"
                        />
                        <H4 className="text-sm font-medium text-[#000000]">
                          Voiceover
                        </H4>
                      </button>
                      {/* )}
                      </FeatureGate> */}
                      <FeatureGate id="demo_edit_animation">
                        {(isEnabled: boolean) => (
                          <button
                            // className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                            //   !isEnabled ? 'opacity-50 cursor-pointer' : ''
                            // }`}
                            className={`position-relative flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors`}
                            // onClick={() => {
                            //   if (!isEnabled) {
                            //     navigate('/billing');
                            //   }
                            // }}
                            disabled={true}
                          >
                            <Badge className="absolute top-[-12px] right-[-5px] rounded-[6px] text-[0.65rem] font-medium px-2 py-0 text-white  bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[20px] leading-[20px] opacity-100">
                              Upcoming
                            </Badge>
                            <div className="flex items-center gap-2 opacity-50">
                              <Image
                                src="../assets/icons/FrameNew3.svg"
                                alt="Animation"
                              />
                              <H4 className="text-sm font-medium text-[#000000]">
                                Animation
                              </H4>
                            </div>
                          </button>
                        )}
                      </FeatureGate>
                      <FeatureGate id="demo_edit_chaptor">
                        {(isEnabled: boolean) => (
                          <button
                            className={`position-relative flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors`}
                            disabled={true}
                            // className={`flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors ${
                            //   !isEnabled ? 'opacity-50 cursor-pointer' : ''
                            // }`}
                            // onClick={() => {
                            //   if (isEnabled) {
                            //     setShowChapterProperties(true);
                            //   } else {
                            //     navigate('/billing');
                            //   }
                            // }}
                          >
                            <Badge className="absolute top-[-12px] right-[-5px] rounded-[6px] text-[0.65rem] font-medium px-2 py-0 text-white  bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[20px] leading-[20px] opacity-100">
                              Upcoming
                            </Badge>
                            <div className="flex items-center gap-2 opacity-50">
                              <Image
                                src="../assets/icons/FrameNew4.svg"
                                alt="Chapter"
                              />
                              <H4 className="text-sm font-medium text-[#000000]">
                                Chapter
                              </H4>
                            </div>
                          </button>
                        )}
                      </FeatureGate>

                      {/* <button
                        className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled
                      >
                        <Image src="../assets/icons/Group 4033.svg" alt="Settings" />
                        <H4 className="text-sm font-medium text-[#000000]">Settings</H4>
                      </button> */}
                    </div>
                  </nav>
                )}
              </div>
            </Row>
          </Container>
        </div>
      </Div>

      <style>
        {`
          .share-dialog-no-close {
            .lucide  {
              display: none !important;
            }
          }
        `}
      </style>

      <Dialog open={shareDemo} onOpenChange={() => setShareDemo(false)}>
        <DialogContent className="share-dialog-no-close max-w-[600px]">
          <DialogHeader className="border-b border-[#E0E0E0] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 w-full justify-between">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <DialogTitle className="text-xl font-semibold">
                      Share
                    </DialogTitle>
                    <Image
                      src="./assets/icons/eye.svg"
                      alt="Share icon"
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="flex items-center gap-2 cursor-pointer">
                    <span className="text-sm text-gray-600">
                      Anyone with the link
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    className="d-flex items-center gap-2 px-4"
                    onClick={handleCopy}
                  >
                    <Image
                      src="./assets/icons/link-svgrepo-com 11.svg"
                      alt="Copy"
                      className="w-4 h-4"
                    />
                    {copyTextShow ? 'Copied!' : 'Copy Link'}
                  </Button>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="py-4 pt-0">
            <div className="flex border-b border-[#E0E0E0] mb-4">
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  shareTab === 'embed'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-500'
                }`}
                onClick={() => setShareTab('embed')}
              >
                Embed
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  shareTab === 'export'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-500'
                }`}
                onClick={() => setShareTab('export')}
              >
                Export
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  shareTab === 'personalized'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-500'
                }`}
                onClick={() => setShareTab('personalized')}
              >
                Personalized Link
              </button>
            </div>

            {shareTab === 'embed' && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-medium">Embed Code</h3>
                  <Button
                    variant="purpuleNone"
                    className="d-flex items-center gap-2"
                    onClick={handleCopyEmbedText}
                  >
                    <FaRegCopy />
                    {copyEmbedTextShow ? 'Copied!' : 'Copy Code'}
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Embed your HappyDemo into 100s of platforms!
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#4353FF] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2024.svg"
                      alt="Webflow"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#000000] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2021.svg"
                      alt="Notion"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#7B68EE] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2003.svg"
                      alt="Clickup"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#FF6B6B] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 1971.svg"
                      alt="Canny"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#00B2FF] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 1749.svg"
                      alt="Messenger"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#0ACF83] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 403.svg"
                      alt="Figma"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#E34F26] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 400.svg"
                      alt="HTML5"
                      className="w-5 h-5"
                    />
                  </a>
                  <button className="w-20 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-sm text-gray-600 hover:bg-gray-50 d-flex">
                    + more
                  </button>
                </div>
              </div>
            )}

            {shareTab === 'export' && (
              <div className="mb-6">
                <h3 className="text-base font-medium mb-4">Export Options</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Image
                        src="./assets/icons/video-file-3-svgrepo-com 1.svg"
                        alt="Video"
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-medium">
                        Export as Video
                      </span>
                    </div>
                    <Button variant="purpuleNone" className="text-sm">
                      Download
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Image
                        src="./assets/icons/gif-svgrepo-com 1.svg"
                        alt="GIF"
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-medium">Export as GIF</span>
                    </div>
                    <Button variant="purpuleNone" className="text-sm">
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {shareTab === 'personalized' && (
              <div className="mb-6">
                <h3 className="text-base font-medium mb-4">
                  Personalized Link Settings
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Create a custom link with your branding and settings.
                </p>
              </div>
            )}

            <div className="border-t border-[#E0E0E0] pt-4">
              <h3 className="text-sm font-medium mb-3">Social</h3>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <Image
                    src="./assets/icons/linkden.svg"
                    alt="LinkedIn"
                    className="w-4 h-4"
                  />
                </button>
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <Image
                    src="./assets/icons/gmial.svg"
                    alt="Email"
                    className="w-4 h-4"
                  />
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details Offcanvas */}
      <Offcanvas
        show={showDetails}
        onHide={() => setShowDetails(false)}
        placement="end"
        backdrop={false}
      >
        <Offcanvas.Header className="bg-[#7B2CBF] text-white p-0">
          <Offcanvas.Title>
            <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
              {/* <Image
                src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                className="cursor-pointer rounded-full bg-orange-500"
                onClick={() => setShowDetails(false)}
              /> */}
              <span onClick={() => setShowDetails(false)}>
                <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
              </span>
              Demo Details
            </H4>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="w-full h-full">
            <Card className="mb-3 border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <H5 className="text-base font-medium text-[#000000] mb-3">
                Demo Information
              </H5>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Title</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.title || 'N/A'}
                </P>
              </Div>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Created On</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.created_at
                    ? DateUtils.formatDate(demoStepsDetails.demo.created_at)
                    : 'N/A'}
                </P>
              </Div>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Total Steps</P>
                <P className="font-medium">
                  {demoStepsDetails?.demoStep?.length || 0}
                </P>
              </Div>

              <Div className="">
                <P className="text-gray-600 mb-1">Category</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.category || 'N/A'}
                </P>
              </Div>
            </Card>
            <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <H5 className="text-base font-medium text-[#000000] mb-3">
                Creator Information
              </H5>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Created By</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.name || 'N/A'}
                </P>
              </Div>

              <Div className="">
                <P className="text-gray-600 mb-1">Last Modified</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.updated_at
                    ? DateUtils.formatDate(demoStepsDetails.demo.updated_at)
                    : 'N/A'}
                </P>
              </Div>
            </Card>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Rename Demo Offcanvas */}
      <Offcanvas
        show={showRename}
        onHide={() => setShowRename(false)}
        placement="end"
        backdrop={false}
      >
        <Offcanvas.Header className="bg-[#7B2CBF] text-white p-0">
          <Offcanvas.Title>
            <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
              {/* <Image
                src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                className="cursor-pointer rounded-full bg-orange-500"
                onClick={() => setShowRename(false)}
              /> */}
              <span onClick={() => setShowRename(false)}>
                <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
              </span>
              Rename Demo
            </H4>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="w-full h-full">
            <Card className="mb-3 border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <Form onSubmit={handleRename} className="w-full">
                <Div>
                  <H4 className="mb-1 text-base font-medium text-[#000000] mb-1">
                    Demo Name
                  </H4>
                  {/* <TextInput
                    placeholder="Enter demo name"
                    className='mb-3'
                    value={newDemoName}
                    onChange={(e) => setNewDemoName(e.target.value)}
                    required
                  /> */}

                  <TextInput
                    placeholder="Demo name"
                    className="mb-2"
                    value={newDemoName}
                    onChange={(e) => setNewDemoName(e.target.value)}
                    required
                    maxLength={50}
                  />
                  <span className="text-danger !text-xs text-right d-block mb-3">
                    {newDemoName.length} /50
                  </span>
                </Div>

                <Div className="text-end gap-2">
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={
                      !newDemoName.trim() || updateDemoNameCatagaryloading
                    }
                  >
                    {updateDemoNameCatagaryloading
                      ? 'Saving...'
                      : 'Save Changes'}
                  </Button>
                  <Button
                    variant="white"
                    type="button"
                    className="ms-2"
                    onClick={() => setShowRename(false)}
                  >
                    Cancel
                  </Button>
                </Div>
              </Form>
            </Card>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Move to Workspace Dialog */}
      <Dialog open={showMoveToWorkspace} onOpenChange={setShowMoveToWorkspace}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center d-flex flex-col justify-center align-items-center gap-2">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                  className="h-6 w-6 text-blue-600"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              Move to Workspace
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to move this demo to shared workspace?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() => setShowMoveToWorkspace(false)}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="primary"
              className="!w-[180px]"
              type="submit"
              loading={updateDemoNameCatagaryloading}
              onClick={() => {
                const newVal = {
                  title: demoStepsDetails?.demo?.title || '',
                  category: 'SHARED_WORKSPACE',
                };
                dispatch(FetchUpdateDemoReq(newVal, id, session.access_token));
                setShowMoveToWorkspace(false);
                toast({
                  variant: 'default',
                  title: 'Demo moved to shared workspace successfully!',
                  duration: 2000
                });
              }}
            >
              Move Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move to Folder Dialog */}
      <Dialog open={showMoveToFolder} onOpenChange={setShowMoveToFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move to Folder</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {folderListResponse?.folders?.filter(
              (folder: any) => folder.category === 'PERSONAL'
            ).length === 0 ? (
              <p className="text-lg font-bold text-red-500 text-center">
                No folder found!
              </p>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-4">
                  Select a folder to move this demo to:
                </p>
                <div className="space-y-2">
                  {folderListResponse?.folders
                    ?.filter((folder: any) => folder.category === 'PERSONAL')
                    ?.map((folder: any) => (
                      <div
                        key={folder.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedFolder === folder.id
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                        onClick={() => setSelectedFolder(folder.id)}
                      >
                        <div className="flex items-center gap-2">
                          <Image
                            src="./assets/icons/folder.svg"
                            alt="folder"
                            className="w-5 h-5"
                          />
                          <span className="text-sm font-medium">
                            {folder.name}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          {/* Show footer buttons only if folders exist */}
          {folderListResponse?.folders?.filter(
            (folder: any) => folder.category === 'PERSONAL'
          ).length > 0 && (
            <DialogFooter>
              <Button
                variant="white"
                onClick={() => {
                  setShowMoveToFolder(false);
                  setSelectedFolder(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleMoveToFolder}
                disabled={!selectedFolder || moveDemoInFolderLoading}
              >
                {moveDemoInFolderLoading ? 'Moving...' : 'Move'}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center">Delete Demo</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete this demo? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 !justify-center">
            <Button variant="white" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="denger"
              onClick={handleDeleteDemo}
              loading={deleteDemoLoading}
            >
              {deleteDemoLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
        <DialogContent className="max-w-[900px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Analytics</DialogTitle>
            <DialogDescription>Demo analytics and statistics</DialogDescription>
          </DialogHeader>
          {!userProfile ? (
            <div
              style={{
                minHeight: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>Loading user/workspace details...</span>
            </div>
          ) : (
            <DemoAnalytics />
          )}
        </DialogContent>
      </Dialog>

      {showModal && (
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1050,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-3 p-4 text-center"
            style={{
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src="/favicon.ico"
              alt="Supademo Logo"
              style={{ width: '64px', height: '64px', marginBottom: '1rem' }}
              className="m-auto mb-3"
            />
            <h3 className="mb-3 fw-bold">Get HappyDemo for free</h3>
            <p className="text-muted mb-4">
              Create engaging interactive product demos. No credit card
              required.
            </p>
            <div className="d-flex gap-3 justify-content-center">
              <button
                className="btn"
                style={{
                  backgroundColor: brandingDetails?.result?.background_color
                    ? `rgba(${Math.round(
                        brandingDetails.result.background_color.r
                      )}, ${Math.round(
                        brandingDetails.result.background_color.g
                      )}, ${Math.round(
                        brandingDetails.result.background_color.b
                      )}, 1)`
                    : '#7B2CBF',
                  color: brandingDetails?.result?.text_color
                    ? `rgba(${Math.round(
                        brandingDetails.result.text_color.r
                      )}, ${Math.round(
                        brandingDetails.result.text_color.g
                      )}, ${Math.round(
                        brandingDetails.result.text_color.b
                      )}, 1)`
                    : '#FFFFFF',
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  minWidth: '120px',
                  opacity: 1,
                }}
                onClick={() =>
                  window.open(
                    brandingDetails?.result?.link ||
                      'https://dev.happydemo.io/',
                    '_blank'
                  )
                }
              >
                {brandingDetails?.result?.button_text || 'Try Happydemo'}
              </button>
              <button
                className="btn btn-outline-secondary px-4 py-2"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Edit;
