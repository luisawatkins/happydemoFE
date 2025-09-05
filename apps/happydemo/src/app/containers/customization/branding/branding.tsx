/* eslint-disable react-hooks/exhaustive-deps */
import {
  Button,
  Card,
  Col,
  ColorPicker,
  H4,
  H6,
  Image,
  Row,
  TextInput,
  ToggleSwitch,
  useToast,
} from '@hd/ui-components';
import styles from './branding.module.scss';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  getBranding,
  updateBranding,
} from '../../../store/customization/actions';
import { GetBrandingReq } from '@api-sdk';

import * as Yup from 'yup';
import { Field, Form, Formik, FormikProps } from 'formik';
import {
  saveUpdateBranding,
  setUpdateBrandingError,
} from '../../../store/customization/reducer';
import { Badge } from 'react-bootstrap';
import logo from '../../../../assets/icons/logo-icon.png';
import FeatureGate from '../../featureGate/featureGate';

/* eslint-disable-next-line */
export interface BrandingProps {}
const SettingsSchema = Yup.object().shape({
  watermark: Yup.string(),
  logo: Yup.string(),
  button_text: Yup.string(),
  link: Yup.string(),
  background_color: Yup.string(),
  textColor: Yup.string(),
  watermark_logo: Yup.string(),
  favicon_logo: Yup.string(),
  favicon_title: Yup.string(),
  cta_title: Yup.string(),
  cta_description: Yup.string(),
  cta_logo: Yup.string(),
  cta_button_text: Yup.string(),
  cta_button_link: Yup.string(),
  cta_button_background_colour: Yup.string(),
  cta_button_text_color: Yup.string(),
  watermark_text: Yup.string().required('Watermark text is required'),
  watermark_link: Yup.string().required('Watermark text is required'),
});

export function Branding(props: BrandingProps) {
  const role = localStorage.getItem('WSrole');
  const { session, logout } = useAuth();
  const [showInvite, setShowInvite] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [plan, setPlan] = useState<boolean | null>(false);
  const [savedWatermarkLogo, setSavedWatermarkLogo] = useState<string>('');
  const [watermarkFileError, setWatermarkFileError] = useState<string | null>(
    null
  );
  const [shareLogoFileError, setShareLogoFileError] = useState<string | null>(
    null
  );
  const [ctaFileError, setCtaFileError] = useState<string | null>(null);
  const [faviconFileError, setFaviconFileError] = useState<string | null>(null);
  const [isWatermarkCancelEnabled, setIsWatermarkCancelEnabled] =
    useState(false);
  const [isShareLogoCancelEnabled, setIsShareLogoCancelEnabled] =
    useState(false);

  const [getUserDetailsResponse, setGetUserDetailsRespons] = useState<
    any | null
  >(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isWatermarkImageChanged, setIsWatermarkImageChanged] = useState(false);

  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const navigation = useNavigate();
  const getUserDetailsRespons = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  useEffect(() => {
    if (getUserDetailsRespons) {
      setGetUserDetailsRespons({
        ...getUserDetailsRespons,
      });
    }
    if (getUserDetailsRespons.plan === 'FREE') {
      setPlan(true);
    }
  }, [getUserDetailsRespons]);

  const getBrandingResponse = useAppSelector(
    (state) => state.customizationReducer.getBrandingResponse
  );
  const getBrandingLoading = useAppSelector(
    (state) => state.customizationReducer.getBrandingLoading
  );
  const getBrandingErrorDetails = useAppSelector(
    (state) => state.customizationReducer.getBrandingErrorDetails
  );
  const updateBrandingResponse = useAppSelector(
    (state) => state.customizationReducer.updateBrandingResponse
  );
  const updateBrandingLoading = useAppSelector(
    (state) => state.customizationReducer.updateBrandingLoading
  );
  const updateBrandingErrorDetails = useAppSelector(
    (state: any) => state.customizationReducer.updateBrandingErrorDetails
  );
  const [selectedBackColor, setSelectedBackColor] = useState<any>({
    r: '255',
    g: '109',
    b: '0',
    a: '1',
  });
  const [selectedColor, setSelectedColor] = useState<any>({
    r: '255',
    g: '255',
    b: '255',
    a: '1',
  });
  const [selectedCtaBackColor, setSelectedCtaBackColor] = useState<any>({
    r: '255',
    g: '109',
    b: '0',
    a: '1',
  });
  const [selectedCtaTextColor, setSelectedCtaTextColor] = useState<any>({
    r: '255',
    g: '255',
    b: '255',
    a: '1',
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
    setSelectedColor(color);
  };
  const handleCtaBackColorChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedCtaBackColor(color);
  };
  const handleCtaTextColorChange = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedCtaTextColor(color);
  };

  const validationSchema = Yup.object().shape({
    watermark_text: Yup.string()
      .required('Watermark text is required')
      .max(20, 'Only 20 characters are allowed')
      .matches(/^[^@0-9]/, 'Should not start with @ or a digit'),
  });

  const colorObjectToString = (colorObj: any) => {
    if (typeof colorObj === 'string') return colorObj;
    if (colorObj && typeof colorObj === 'object' && colorObj.r !== undefined) {
      return `rgba(${colorObj.r}, ${colorObj.g}, ${colorObj.b}, ${colorObj.a})`;
    }
    return '';
  };

  const ctaColorObjectToString = (colorObj: any) => {
    if (typeof colorObj === 'string') {
      const rgbaMatch = colorObj.match(
        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
      );
      if (rgbaMatch) {
        return `rgba(${rgbaMatch[1]}, ${rgbaMatch[2]}, ${rgbaMatch[3]}, 1)`;
      }
      return colorObj;
    }
    if (colorObj && typeof colorObj === 'object' && colorObj.r !== undefined) {
      return `rgba(${colorObj.r}, ${colorObj.g}, ${colorObj.b}, 1)`;
    }
    return '';
  };

  const saveLogoSection = (values: any, setFieldValue: any) => {
    const payload = {
      button_text: values.button_text || 'Create Demo',
      link: values.link || 'https://happydemo.dev/',
      background_color: `rgba(${selectedBackColor.r}, ${selectedBackColor.g}, ${
        selectedBackColor.b
      }, ${selectedBackColor.a / 100})`,
      text_color: `rgba(${selectedColor.r}, ${selectedColor.g}, ${
        selectedColor.b
      }, ${selectedColor.a / 100})`,
    };

    dispatch(
      updateBranding(
        session.access_token,
        payload as GetBrandingReq,
        getUserDetailsResponse?.defaultWorkspace.id
      )
    );
  };

  const saveFaviconSection = (values: any, setFieldValue: any) => {
    let base64FaviconFile = null;
    if (values.favicon_logo && values.favicon_logo.startsWith('data:image')) {
      base64FaviconFile = values.favicon_logo.split(',')[1];
    }

    const payload: any = {
      favicon_title: values.favicon_title || '',
    };

    if (base64FaviconFile) {
      payload.favicon_logo = base64FaviconFile;
    }

    dispatch(
      updateBranding(
        session.access_token,
        payload as GetBrandingReq,
        getUserDetailsResponse?.defaultWorkspace.id
      )
    );
  };

  const saveCtaSection = (values: any, setFieldValue: any) => {
    let base64CtaFile = null;

    if (values.cta_logo && values.cta_logo.startsWith('data:image')) {
      base64CtaFile = values.cta_logo.split(',')[1];
    }

    const payload: any = {
      cta_title: values.cta_title || '',
      cta_description: values.cta_description || '',
      cta_button_text: values.cta_button_text || 'Get Started',
      cta_button_link: values.cta_button_link || '',
      cta_button_background_colour: `rgba(${selectedCtaBackColor.r}, ${selectedCtaBackColor.g}, ${selectedCtaBackColor.b}, 1)`,
      cta_button_text_color: `rgba(${selectedCtaTextColor.r}, ${selectedCtaTextColor.g}, ${selectedCtaTextColor.b}, 1)`,
    };

    if (base64CtaFile) {
      payload.cta_logo = base64CtaFile;
    }

    dispatch(
      updateBranding(
        session.access_token,
        payload as GetBrandingReq,
        getUserDetailsResponse?.defaultWorkspace.id
      )
    );
  };

  const [initialValues, setInitialValues] = useState({
    watermark: 'true',
    logo: '',
    button_text: '',
    link: '',
    backgroundColor: '',
    textColor: '',
    watermark_logo: logo,
    watermark_text: 'Visit Happy Demo',
    watermark_link: 'https://happydemo.io',
    favicon_logo: '',
    favicon_title: '',
    cta_title: '',
    cta_description: '',
    cta_logo: '',
    cta_button_text: '',
    cta_button_link: '',
    cta_button_background_colour: '',
    cta_button_text_color: '',
  });

  useEffect(() => {
    if (
      !getBrandingLoading &&
      !getBrandingErrorDetails &&
      !getBrandingResponse &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      dispatch(
        getBranding(
          session?.access_token,
          getUserDetailsResponse?.defaultWorkspace.id
        )
      );
    }

    if (
      getBrandingResponse &&
      !getBrandingLoading &&
      !getBrandingErrorDetails
    ) {
      setInitialValues((prevValues) => ({
        ...prevValues,
        watermark: getBrandingResponse.result.watermark.toString(),
        logo: getBrandingResponse.result.logo_url,
        button_text: getBrandingResponse.result.button_text,
        link: getBrandingResponse.result.link,
        backgroundColor: getBrandingResponse.result.backgroundColor,
        textColor: getBrandingResponse.result.textColor,
        watermark_logo: getBrandingResponse.result.watermark_logo_url || logo,
        watermark_text:
          getBrandingResponse.result.watermark_text || 'Visit Happy Demo',
        watermark_link:
          getBrandingResponse.result.watermark_link || 'https://happydemo.io',
        favicon_logo: getBrandingResponse.result.favicon_logo_url || '',
        favicon_title: getBrandingResponse.result.favicon_title || '',
        cta_title: getBrandingResponse.result.cta_title || '',
        cta_description: getBrandingResponse.result.cta_description || '',
        cta_logo: getBrandingResponse.result.cta_logo_url || '',
        cta_button_text: getBrandingResponse.result.cta_button_text || '',
        cta_button_link: getBrandingResponse.result.cta_button_link || '',
        cta_button_background_colour:
          getBrandingResponse.result.cta_button_background_colour || '',
        cta_button_text_color:
          getBrandingResponse.result.cta_button_text_color || '',
      }));
      if (getBrandingResponse.result.background_color) {
        setSelectedBackColor({
          r: parseInt(getBrandingResponse.result.background_color.r),
          g: parseInt(getBrandingResponse.result.background_color.g),
          b: parseInt(getBrandingResponse.result.background_color.b),
          // Convert decimal alpha to percentage (multiply by 100)
          a: parseFloat(getBrandingResponse.result.background_color.a) * 100,
        });
      }

      if (getBrandingResponse.result.text_color) {
        setSelectedColor({
          r: parseInt(getBrandingResponse.result.text_color.r),
          g: parseInt(getBrandingResponse.result.text_color.g),
          b: parseInt(getBrandingResponse.result.text_color.b),
          // Convert decimal alpha to percentage (multiply by 100)
          a: parseFloat(getBrandingResponse.result.text_color.a) * 100,
        });
      }

      if (getBrandingResponse.result.cta_button_background_colour) {
        const ctaBgColorMatch =
          getBrandingResponse.result.cta_button_background_colour.match(
            /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
          );
        if (ctaBgColorMatch) {
          setSelectedCtaBackColor({
            r: parseInt(ctaBgColorMatch[1]),
            g: parseInt(ctaBgColorMatch[2]),
            b: parseInt(ctaBgColorMatch[3]),
            a: ctaBgColorMatch[4]
              ? Math.round(parseFloat(ctaBgColorMatch[4]) * 100)
              : 100,
          });
        }
      }

      if (getBrandingResponse.result.cta_button_text_color) {
        const ctaTextColorMatch =
          getBrandingResponse.result.cta_button_text_color.match(
            /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
          );
        if (ctaTextColorMatch) {
          setSelectedCtaTextColor({
            r: parseInt(ctaTextColorMatch[1]),
            g: parseInt(ctaTextColorMatch[2]),
            b: parseInt(ctaTextColorMatch[3]),
            a: ctaTextColorMatch[4]
              ? Math.round(parseFloat(ctaTextColorMatch[4]) * 100)
              : 100,
          });
        }
      }
    }
    if (updateBrandingResponse && !updateBrandingErrorDetails) {
      if (updateBrandingResponse.result?.watermark_logo_url) {
        const newLogo = updateBrandingResponse.result.watermark_logo_url;
        setSavedWatermarkLogo(newLogo);

        setInitialValues((prevValues) => ({
          ...prevValues,
          watermark_logo: getBrandingResponse.result.watermark_logo_url || '',
        }));

        setSavedWatermarkLogo(
          getBrandingResponse.result.watermark_logo_url || ''
        );
      }

      dispatch(
        getBranding(
          session.access_token,
          getUserDetailsResponse?.defaultWorkspace.id
        )
      );
      dispatch(saveUpdateBranding(null as any));

      toast({
        variant: 'default',
        title: 'Branding updated successfully!',
        duration: 2000,
      });
    }

    if (
      !updateBrandingLoading &&
      (updateBrandingResponse || updateBrandingErrorDetails) &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      if (updateBrandingErrorDetails) {
        dispatch(setUpdateBrandingError(null as any));
        toast({
          variant: 'destructive',
          title: updateBrandingErrorDetails,
          duration: 2000,
        });
      }
    }
  }, [
    getUserDetailsResponse,
    getBrandingLoading,
    getBrandingErrorDetails,
    getBrandingResponse,
    updateBrandingLoading,
    updateBrandingErrorDetails,
    updateBrandingResponse,
  ]);

  const [isDisabled, setIsDisabled] = useState(false);
  const [isDisabledButton, setIsDisabledButton] = useState(false);

  const closeShowInvite = () => {
    setShowInvite(false);
    navigation('/');
  };

  const formikRef = useRef<FormikProps<any>>(null);

  useEffect(() => {
    if (
      getUserDetailsResponse &&
      getUserDetailsResponse.plan &&
      getUserDetailsResponse.plan === 'FREE'
    ) {
      setIsDisabledButton(true);
      if (formikRef.current) {
        formikRef.current.setFieldValue('watermark', 'true');
        formikRef.current.setFieldValue('watermark_text', 'Visit Happy Demo');
        formikRef.current.setFieldValue(
          'watermark_link',
          'https://happydemo.io'
        );
        formikRef.current.setFieldValue('watermark_logo', logo);
      }
    }
  }, [getUserDetailsResponse]);

  // Add this helper function before the Branding component
  const rgbaToHex = (rgba: { r: number; g: number; b: number }) => {
    const toHex = (n: number) => {
      const hex = n.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(rgba.r)}${toHex(rgba.g)}${toHex(rgba.b)}`;
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const validateFile = (file: File) => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      return 'Please upload a valid image file (JPEG, PNG, or SVG)';
    }
    if (file.size > maxSize) {
      return 'File size should be less than 5MB';
    }
    return null;
  };

  return getBrandingLoading ? (
    <div className={styles['loadercontainer']}>
      <span className={styles['loader']}></span>
    </div>
  ) : (
    <div className={styles['container']}>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={SettingsSchema}
        onSubmit={(values) => {
          //
        }}
      >
        {({
          values,
          errors,
          touched,
          dirty,
          setFieldValue,
          setFieldTouched,
          handleChange,
        }) => {
          const handleFileUpload = (
            event: React.ChangeEvent<HTMLInputElement>
          ) => {
            const file = event.target.files?.[0];
            setFileError(null);

            if (file) {
              const error = validateFile(file);
              if (error) {
                setFileError(error);
                event.target.value = '';
                return;
              }

              setUploadedFileName(file.name);

              const reader = new FileReader();
              reader.onloadend = () => {
                const result = reader.result as string;
                setFieldValue('logo', result);
              };
              reader.onerror = () => {
                setFileError('Error reading file. Please try again.');
                event.target.value = '';
              };
              reader.readAsDataURL(file);
            }
          };

          const isWatermarkChanged =
            values.watermark !== initialValues.watermark ||
            values.watermark_text !== initialValues.watermark_text ||
            values.watermark_link !== initialValues.watermark_link ||
            values.watermark_logo !== initialValues.watermark_logo;

          const isWatermarkButtonsDisabled =
            !isWatermarkChanged || updateBrandingLoading;

          /* Share page with logo */
          const isShareLogoChanged =
            values.logo !== initialValues.logo || uploadedFileName !== null;
          const isShareLogoButtonsDisabled =
            !isShareLogoChanged || updateBrandingLoading;
          /*share button demo*/
          const isShareButtonTextChanged =
            values.button_text !== initialValues.button_text;
          const isLinkChanged = values.link !== initialValues.link;

          const isBackColorChanged =
            JSON.stringify(selectedBackColor) !==
            JSON.stringify({
              r: parseInt(
                getBrandingResponse?.result?.background_color?.r || 0
              ),
              g: parseInt(
                getBrandingResponse?.result?.background_color?.g || 0
              ),
              b: parseInt(
                getBrandingResponse?.result?.background_color?.b || 0
              ),
              a:
                parseFloat(
                  getBrandingResponse?.result?.background_color?.a || 0
                ) * 100,
            });

          const isTextColorChanged =
            JSON.stringify(selectedColor) !==
            JSON.stringify({
              r: parseInt(getBrandingResponse?.result?.text_color?.r || 0),
              g: parseInt(getBrandingResponse?.result?.text_color?.g || 0),
              b: parseInt(getBrandingResponse?.result?.text_color?.b || 0),
              a:
                parseFloat(getBrandingResponse?.result?.text_color?.a || 0) *
                100,
            });

          const isDemoButtonChanged =
            isShareButtonTextChanged ||
            isLinkChanged ||
            isBackColorChanged ||
            isTextColorChanged;
          const isDemoButtonsDisabled =
            !isDemoButtonChanged || updateBrandingLoading;

          /*call to actions settings*/
          const isCtaChanged =
            values.cta_title !== initialValues.cta_title ||
            values.cta_description !== initialValues.cta_description ||
            values.cta_button_text !== initialValues.cta_button_text ||
            values.cta_button_link !== initialValues.cta_button_link ||
            values.cta_logo !== initialValues.cta_logo ||
            // Add these two lines to track color changes
            JSON.stringify(selectedCtaBackColor) !==
              JSON.stringify(
                getBrandingResponse?.result.cta_button_background_colour
                  ? {
                      r: parseInt(
                        getBrandingResponse.result.cta_button_background_colour.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[1] || '0'
                      ),
                      g: parseInt(
                        getBrandingResponse.result.cta_button_background_colour.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[2] || '0'
                      ),
                      b: parseInt(
                        getBrandingResponse.result.cta_button_background_colour.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[3] || '0'
                      ),
                      a: getBrandingResponse.result.cta_button_background_colour.match(
                        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                      )?.[4]
                        ? Math.round(
                            parseFloat(
                              getBrandingResponse.result.cta_button_background_colour.match(
                                /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                              )?.[4] || '1'
                            ) * 100
                          )
                        : 100,
                    }
                  : { r: '', g: '', b: '', a: '' }
              ) ||
            JSON.stringify(selectedCtaTextColor) !==
              JSON.stringify(
                getBrandingResponse?.result.cta_button_text_color
                  ? {
                      r: parseInt(
                        getBrandingResponse.result.cta_button_text_color.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[1] || '0'
                      ),
                      g: parseInt(
                        getBrandingResponse.result.cta_button_text_color.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[2] || '0'
                      ),
                      b: parseInt(
                        getBrandingResponse.result.cta_button_text_color.match(
                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                        )?.[3] || '0'
                      ),
                      a: getBrandingResponse.result.cta_button_text_color.match(
                        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                      )?.[4]
                        ? Math.round(
                            parseFloat(
                              getBrandingResponse.result.cta_button_text_color.match(
                                /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                              )?.[4] || '1'
                            ) * 100
                          )
                        : 100,
                    }
                  : { r: '', g: '', b: '', a: '' }
              );

          const isCtaButtonsDisabled = !isCtaChanged || updateBrandingLoading;

          /*Demo Share page- Favicon*/
          const isFaviconTitleChanged =
            values.favicon_title !== initialValues.favicon_title;
          const isFaviconLogoChanged =
            values.favicon_logo !== initialValues.favicon_logo;

          const isFaviconChanged =
            isFaviconTitleChanged || isFaviconLogoChanged;

          const isFaviconButtonsDisabled =
            !isFaviconChanged || updateBrandingLoading;

          return (
            <Form>
              <div
                className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full"
                id="custom_branding_watermark_text"
              >
                <Row
                  className={` pt-2 ${
                    isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Col sm="6">
                    <Row>
                      <Col sm="10">
                        <div className="flexDiv gap-3">
                          <H4 className={'text-lg font-medium'}>
                            Watermark CTA
                          </H4>
                          {plan && (
                            <Badge
                              className="rounded-[20px] text-[10px] font-normal px-2 text-white 
             bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )}
                        </div>
                        <H6 className="text-xs">
                          Add a persistent watermark CTA to the bottom right of
                          your Happydemos.
                        </H6>
                        <div className="flexDiv gap-2">
                          <ToggleSwitch
                            name="watermark"
                            id="Showhappydemobadge"
                            checked={values.watermark === 'true'}
                            onChange={(e) =>
                              setFieldValue(
                                'watermark',
                                e.target.checked.toString()
                              )
                            }
                            disabled={role === 'Viewer'}
                          />

                          <label
                            htmlFor="Showhappydemobadge"
                            className="!text-[14px] !font-medium"
                          >
                            Enable Watermark
                          </label>
                        </div>
                      </Col>
                    </Row>

                    {values.watermark === 'true' && (
                      <>
                        <Row className="mt-3">
                          <div className="col-10">
                            <label
                              htmlFor="Watermark Text"
                              className="!text-[14px] !font-medium"
                            >
                              Watermark Text
                            </label>
                            <FeatureGate id="custom_branding_watermark_text">
                              {(isEnabled: boolean) => (
                                <Field
                                  name="watermark_text"
                                  render={() => {
                                    const val = values.watermark_text || '';
                                    const startsWithInvalidChar =
                                      /^[@0-9]/.test(val);
                                    const hasSpecialChar = /[^a-zA-Z0-9 ]/.test(
                                      val
                                    ); // allow letters, digits, and spaces
                                    const isTooLong = val.length > 50;

                                    let errorText = '';
                                    if (startsWithInvalidChar) {
                                      errorText =
                                        'Should not start with @ or digit';
                                    } else if (hasSpecialChar) {
                                      errorText =
                                        'Special characters are not allowed';
                                    } else if (isTooLong) {
                                      // errorText = 'Only 30 characters are allowed';
                                    } else if (
                                      touched.watermark_text &&
                                      errors.watermark_text
                                    ) {
                                      errorText = errors.watermark_text;
                                    }

                                    return (
                                      <>
                                        <TextInput
                                          className="mb-1"
                                          type="text"
                                          placeholder="Watermark Text"
                                          value={val}
                                          onChange={(e) => {
                                            const inputVal = e.target.value;
                                            // Allow only if no special characters and length <= 20
                                            if (
                                              !/[^a-zA-Z0-9 ]/.test(inputVal) &&
                                              inputVal.length <= 50
                                            ) {
                                              handleChange('watermark_text')(e);
                                            }
                                          }}
                                          onBlur={() =>
                                            setFieldTouched('watermark_text')
                                          }
                                          isValid={
                                            touched.watermark_text && !errorText
                                          }
                                          isInvalid={!!errorText}
                                          disabled={
                                            role === 'Viewer' ||
                                            isDisabledButton
                                          }
                                        />
                                        <span className="text-danger !text-xs text-right d-block">
                                          {val.length} /50
                                        </span>
                                        <div className="d-flex align-items-center">
                                          {errorText && (
                                            <span
                                              className="text-danger text-sm ms-2"
                                              style={{ marginTop: '-16px' }}
                                            >
                                              {errorText}
                                            </span>
                                          )}
                                        </div>

                                        {/* {errorText && (
                                          <div className="text-danger text-sm mt-1">
                                            {errorText}
                                          </div>
                                        )} */}
                                      </>
                                    );
                                  }}
                                />
                              )}
                            </FeatureGate>
                          </div>
                        </Row>
                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="Watermark Link"
                              className="!text-[14px] !font-medium"
                            >
                              Watermark Link
                            </label>
                            <Field
                              name="watermark_link"
                              render={() => (
                                <TextInput
                                  type="text"
                                  placeholder="https://example.com"
                                  value={values.watermark_link}
                                  onChange={handleChange('watermark_link')}
                                  onBlur={() =>
                                    setFieldTouched('watermark_link')
                                  }
                                  isValid={
                                    touched.watermark_link &&
                                    !errors.watermark_link
                                  }
                                  isInvalid={!!errors.watermark_link}
                                  disabled={
                                    role === 'Viewer' || isDisabledButton
                                  }
                                />
                              )}
                            />
                          </div>
                        </Row>

                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="Watermark Logo"
                              className="!text-[14px] !font-medium"
                            >
                              Watermark Logo
                            </label>
                            <div>
                              {/* Upload Button Style */}
                              <label
                                htmlFor="logo-upload"
                                className="border"
                                style={{
                                  cursor: 'pointer',
                                  display: 'inline-block',
                                  padding: '10px',
                                  backgroundColor: '#f5f5f5',
                                  borderRadius: '8px',
                                  width: '100%',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: '24px',
                                    marginBottom: '8px',
                                  }}
                                >
                                  <Image
                                    src={
                                      uploadedImage
                                        ? '../assets/icons/uploaded.png'
                                        : '../assets/icons/upload.png'
                                    }
                                    className="w-5 h-5 m-auto"
                                  />
                                </div>
                                <div className="text-center">Upload Logo</div>
                              </label>

                              {/* Hidden file input */}
                              {/* <input
                                type="file"
                                id="logo-upload"
                                accept="image/*"
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  setFileError(null);

                                  if (file) {
                                    const error = validateFile(file);
                                    if (error) {
                                      setFileError(error);
                                      setUploadSuccess(false);
                                      event.target.value = '';
                                      return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const result = e.target?.result as string;
                                      setFieldValue('watermark_logo', result);
                                      setUploadedImage(result);
                                      setUploadSuccess(true);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                style={{ display: 'none' }}
                                disabled={role === 'Viewer' || isDisabledButton}
                              />
                              {fileError && (
                                <div className="text-red-500 text-sm mt-2">{fileError}</div>
                              )} */}

                              <input
                                type="file"
                                id="logo-upload"
                                accept="image/*"
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  setWatermarkFileError(null);

                                  if (file) {
                                    const error = validateFile(file);
                                    if (error) {
                                      setWatermarkFileError(error);
                                      setUploadSuccess(false);
                                      event.target.value = '';
                                      return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const result = e.target?.result as string;
                                      setFieldValue('watermark_logo', result);
                                      setUploadedImage(result);
                                      setUploadSuccess(true);
                                      setIsWatermarkCancelEnabled(true); // ✅ Enable Cancel
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                style={{ display: 'none' }}
                                disabled={role === 'Viewer' || isDisabledButton}
                              />

                              {watermarkFileError && (
                                <div className="text-red-500 text-sm mt-2 text-left">
                                  <b>{watermarkFileError}</b>
                                </div>
                              )}
                            </div>
                          </div>
                        </Row>
                      </>
                    )}

                    <div className="flexDiv gap-2">
                      <Button
                        className={'w-auto'}
                        variant="none"
                        onClick={() => {
                          setFieldValue('watermark', initialValues.watermark);
                          setFieldValue(
                            'watermark_text',
                            initialValues.watermark_text
                          );
                          setFieldValue(
                            'watermark_link',
                            initialValues.watermark_link
                          );
                          setFieldValue(
                            'watermark_logo',
                            initialValues.watermark_logo
                          );
                        }}
                        disabled={role === 'Viewer' || isDisabledButton}
                      >
                        {' '}
                        Cancel
                      </Button>
                      <Button
                        className={'w-auto'}
                        variant="primary"
                        onClick={() => {
                          if (values.watermark === 'true') {
                            if (
                              !values.watermark_text ||
                              !values.watermark_link
                            ) {
                              toast({
                                variant: 'destructive',
                                title:
                                  'Please fill in both watermark text and watermark link before uploading logo.',
                                duration: 2000,
                              });
                              return;
                            }
                          }

                          let base64File: string | null = null;
                          if (
                            values.watermark_logo &&
                            values.watermark_logo.startsWith('data:image')
                          ) {
                            base64File = values.watermark_logo.split(',')[1];
                          }

                          const payload: any = {
                            watermark_text: values.watermark_text,
                            watermark_link: values.watermark_link,
                          };

                          if (base64File) {
                            payload.watermark_logo = base64File;
                          }

                          dispatch(
                            updateBranding(
                              session.access_token,
                              payload as GetBrandingReq,
                              getUserDetailsResponse?.defaultWorkspace.id
                            )
                          );
                        }}
                        disabled={
                          role === 'Viewer' ||
                          isWatermarkButtonsDisabled ||
                          isDisabledButton
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </Col>
                  <Col
                    sm="6"
                    className="align-items-center justify-content-end"
                  >
                    <div className="w-full pb-8 pr-8 bg-[#ebebeb] rounded-[8px] pe-3 pb-3">
                      <Card className="relative w-full h-auto border-0 p-0 bg-white rounded-tl-lg rounded-br-lg overflow-hidden z-0">
                        <Image
                          src="../assets/icons/watermark_blur_cta.png"
                          className="absolute top-0 left-0 w-full h-full -z-10"
                        />
                        <div className="h-24 p-0  md:h-30">
                          <div className="absolute right-2  bottom-2 sm:right-5 text-sm sm:bottom-5 border-[#ff6d00] px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-[6px] bg-[#ff6d00] shadow-sm cursor-pointer hover:shadow-md">
                            <a
                              href=""
                              target="_blank"
                              rel="noreferrer"
                              className="shadow-md"
                            >
                              {(values.watermark_logo ||
                                values.watermark_text) && (
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <Image
                                    src={values.watermark_logo}
                                    alt="Watermark Logo"
                                    className="w-[20px] h-[20px] inline-flex me-1 rounded-[50%]"
                                  />
                                  {values.watermark_text && (
                                    <p className="text-xs font-medium text-white hover:text-gray-900 sm:text-xs">
                                      {values.watermark_text}
                                    </p>
                                  )}
                                </div>
                              )}
                            </a>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </Col>
                </Row>
              </div>

              <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                <Row
                  className={` pt-4 ${
                    isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  } `}
                >
                  <Col sm="6">
                    <Row>
                      <Col sm="10">
                        <div className="flexDiv gap-3">
                          <H4 className={'text-lg font-medium mb-1'}>
                            Share page with logo
                          </H4>
                          {plan && (
                            <Badge
                              className="rounded-[20px] text-[10px] font-normal px-2 text-white 
             bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )}
                        </div>
                        <H6 className="text-xs">
                          Upload your own logo to appear in the top-left of
                          pages with demos that you choose to share.
                        </H6>
                      </Col>
                    </Row>
                    <FeatureGate id="custom_branding_share_page_favicon">
                      {(isEnabled: boolean) => (
                        <Row>
                          <Col sm="10">
                            <div className="flexDiv ">
                              <div className="w-full">
                                <input
                                  type="file"
                                  ref={fileInputRef}
                                  onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    setShareLogoFileError(null);

                                    if (file) {
                                      const error = validateFile(file);
                                      if (error) {
                                        setShareLogoFileError(error);
                                        event.target.value = '';
                                        return;
                                      }

                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        const result = reader.result as string;
                                        setFieldValue('logo', result);
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  accept="image/jpeg,image/png,image/svg+xml"
                                  style={{ display: 'none' }}
                                  disabled={role === 'Viewer' || !isEnabled}
                                />

                                <div
                                  onClick={() => {
                                    if (!isDisabled) {
                                      fileInputRef.current?.click();
                                    }
                                  }}
                                  className={`inline-block p-[10px] bg-[#f5f5f5] rounded-[8px] border w-full text-center ${
                                    isDisabled
                                      ? 'cursor-not-allowed'
                                      : 'cursor-pointer hover:bg-gray-100'
                                  }`}
                                >
                                  <div className="flex flex-col items-center justify-center space-y-2 text-gray-600">
                                    <Image
                                      src={
                                        values.logo &&
                                        values.logo !== initialValues.logo
                                          ? '../assets/icons/uploaded.png'
                                          : '../assets/icons/upload.png'
                                      }
                                      alt="Upload Icon"
                                      className="w-5 h-5"
                                    />
                                    <span className="text-black text-[0.75rem] font-medium">
                                      Upload Logo
                                    </span>
                                  </div>
                                </div>

                                {shareLogoFileError && (
                                  <p className="text-red-500 text-sm mt-2 text-left">
                                    {shareLogoFileError}
                                  </p>
                                )}
                              </div>

                              {fileError && (
                                <div className="text-red-500 text-sm mt-2">
                                  {fileError}
                                </div>
                              )}
                            </div>
                          </Col>
                        </Row>
                      )}
                    </FeatureGate>
                    <FeatureGate id="custom_branding_share_page_favicon">
                      {(isEnabled: boolean) => (
                        <div className="flexDiv gap-2">
                          <Button
                            className={'w-auto'}
                            variant="none"
                            onClick={() => {
                              setFieldValue(
                                'cta_title',
                                initialValues.cta_title
                              );
                              setFieldValue(
                                'cta_description',
                                initialValues.cta_description
                              );
                              setFieldValue(
                                'cta_button_text',
                                initialValues.cta_button_text
                              );
                              setFieldValue(
                                'cta_button_link',
                                initialValues.cta_button_link
                              );
                              setFieldValue('cta_logo', initialValues.cta_logo);
                              setSelectedCtaBackColor(
                                getBrandingResponse?.result
                                  .cta_button_background_colour
                                  ? {
                                      r: parseInt(
                                        getBrandingResponse.result.cta_button_background_colour.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[1] || ''
                                      ),
                                      g: parseInt(
                                        getBrandingResponse.result.cta_button_background_colour.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[2] || ''
                                      ),
                                      b: parseInt(
                                        getBrandingResponse.result.cta_button_background_colour.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[3] || ''
                                      ),
                                      a: getBrandingResponse.result.cta_button_background_colour.match(
                                        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                      )?.[4]
                                        ? Math.round(
                                            parseFloat(
                                              getBrandingResponse.result.cta_button_background_colour.match(
                                                /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                              )?.[4] || '1'
                                            ) * 100
                                          )
                                        : 100,
                                    }
                                  : { r: '', g: '', b: '', a: '' }
                              );
                              setSelectedCtaTextColor(
                                getBrandingResponse?.result
                                  .cta_button_text_color
                                  ? {
                                      r: parseInt(
                                        getBrandingResponse.result.cta_button_text_color.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[1] || ''
                                      ),
                                      g: parseInt(
                                        getBrandingResponse.result.cta_button_text_color.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[2] || ''
                                      ),
                                      b: parseInt(
                                        getBrandingResponse.result.cta_button_text_color.match(
                                          /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                        )?.[3] || ''
                                      ),
                                      a: getBrandingResponse.result.cta_button_text_color.match(
                                        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                      )?.[4]
                                        ? Math.round(
                                            parseFloat(
                                              getBrandingResponse.result.cta_button_text_color.match(
                                                /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                              )?.[4] || '1'
                                            ) * 100
                                          )
                                        : 100,
                                    }
                                  : { r: '', g: '', b: '', a: '' }
                              );
                            }}
                            disabled={role === 'Viewer' || isCtaButtonsDisabled}
                          >
                            Cancel
                          </Button>

                          <Button
                            className={'w-auto'}
                            variant="primary"
                            onClick={() => {
                              let base64File: string | null = null;
                              if (
                                values.logo &&
                                values.logo.startsWith('data:image')
                              ) {
                                base64File = values.logo.split(',')[1];
                              }

                              const payload: any = {};
                              if (base64File) {
                                payload.file = base64File;
                              }

                              dispatch(
                                updateBranding(
                                  session.access_token,
                                  payload as GetBrandingReq,
                                  getUserDetailsResponse?.defaultWorkspace.id
                                )
                              );

                              if (base64File) {
                                const newLogo = `data:image/png;base64,${base64File}`;
                                setInitialValues((prev) => ({
                                  ...prev,
                                  logo: newLogo,
                                }));
                                setFieldValue('logo', newLogo);
                              }
                            }}
                            disabled={
                              role === 'Viewer' ||
                              isDisabled ||
                              isShareLogoButtonsDisabled ||
                              updateBrandingLoading ||
                              !isEnabled
                            }
                          >
                            Save
                          </Button>
                        </div>
                      )}
                    </FeatureGate>
                  </Col>
                  <Col
                    sm="6"
                    className="align-items-center justify-content-end"
                  >
                    <div className="w-full bg-[#e5e5e5] border pt-3 pl-4 rounded-[6px] rounded-br-none">
                      <div className="bg-gray-50 border-t-0 h-full w-full">
                        {/* Top Section */}
                        <div className="px-4 border-b bg-white">
                          <div className="py-3">
                            {values.logo && values.logo !== '' ? (
                              <Image
                                src={values.logo}
                                alt="Uploaded logo"
                                className="w-[auto] me-1 h-[25px]"
                                style={{ maxWidth: '100%', maxHeight: '200px' }}
                              />
                            ) : (
                              <Image
                                src="../assets/icons/image 118.svg"
                                alt="Default logo placeholder"
                                className="w-[auto] me-1 h-[25px]"
                              />
                            )}
                          </div>
                        </div>

                        {/* Bottom spacer */}
                        <div className="w-full bg-[#fff] px-4 pt-3">
                          <Image src="../assets/icons/share_logo_img.png" />
                        </div>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                <Row className="pt-4 items-start">
                  <Col sm="6">
                    <Row>
                      <Col sm="10">
                        <div className="flexDiv gap-3">
                          <H4 className={'text-lg font-medium'}>
                            Share Demo Button
                          </H4>
                          {plan && (
                            <Badge
                              className="rounded-[20px] text-[10px] font-normal px-2 text-white bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )}
                        </div>
                        <H6 className="text-xs">
                          Customise button of pages with demos that you choose
                          to share.
                        </H6>
                      </Col>
                    </Row>

                    <FeatureGate id="custom_branding_share_demo_button_text">
                      {(isEnabled: boolean) => (
                        <Row className="mt-3">
                          <div className="col-10">
                            <label
                              htmlFor="Button Text"
                              className="!text-[14px] !font-medium"
                            >
                              Button Text
                            </label>
                            <Field
                              name="button_text"
                              render={() => {
                                const val = values.button_text || '';
                                const startsWithInvalidChar = /^[^a-zA-Z]/.test(
                                  val
                                ); // checks for non-letter start
                                const isTooLong = val.length > 30;
                                const isEmptyTouched =
                                  touched.button_text && val.trim() === '';

                                let errorText = '';
                                if (startsWithInvalidChar) {
                                  errorText =
                                    'Should not start with a special character or digit';
                                } else if (isTooLong) {
                                  errorText = 'Only 30 characters are allowed';
                                } else if (
                                  isEmptyTouched &&
                                  errors.button_text
                                ) {
                                  errorText = errors.button_text;
                                }

                                return (
                                  <>
                                    <TextInput
                                      type="text"
                                      className="mb-1"
                                      placeholder="Create Demo"
                                      value={val}
                                      onChange={(e) => {
                                        const inputVal = e.target.value;
                                        // Allow if <= 20 characters and no special char at start
                                        if (inputVal.length <= 30) {
                                          handleChange('button_text')(e);
                                        }
                                      }}
                                      onBlur={() =>
                                        setFieldTouched('button_text')
                                      }
                                      isValid={
                                        touched.button_text &&
                                        !errorText &&
                                        val.trim() !== ''
                                      }
                                      isInvalid={
                                        !!errorText && val.trim() !== ''
                                      }
                                      disabled={role === 'Viewer' || !isEnabled}
                                    />
                                    <span className="text-danger !text-xs text-right d-block">
                                      {val.length} / 30
                                    </span>
                                    {errorText && val.trim() !== '' && (
                                      <div className="text-danger text-sm mt-1">
                                        {errorText}
                                      </div>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <FeatureGate id="custom_branding_share_demo_button_link">
                      {(isEnabled: boolean) => (
                        <Row>
                          <div className="col-10 mb-3">
                            <label
                              htmlFor="Link"
                              className="!text-[14px] !font-medium"
                            >
                              Link
                            </label>
                            <Field
                              name="link"
                              render={() => (
                                <TextInput
                                  type="text"
                                  placeholder="https://happydemo.io"
                                  value={values.link}
                                  onChange={handleChange('link')}
                                  onBlur={() => setFieldTouched('link')}
                                  isValid={touched.link && !errors.link}
                                  isInvalid={!!errors.link}
                                  disabled={role === 'Viewer' || !isEnabled}
                                />
                              )}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>

                    <Row className="mb-3">
                      <FeatureGate id="custom_branding_share_demo_button_background_color">
                        {(isEnabled: boolean) => (
                          <Col sm="6">
                            <label
                              htmlFor=""
                              className="!text-[14px] !font-medium"
                            >
                              Background Colour
                            </label>
                            <ColorPicker
                              onColorChange={handleBackColorChange}
                              value={selectedBackColor}
                              disabled={role === 'Viewer' || !isEnabled}
                            />
                          </Col>
                        )}
                      </FeatureGate>
                      <FeatureGate id="custom_branding_share_demo_button_text_color">
                        {(isEnabled: boolean) => (
                          <Col sm="6">
                            <label
                              htmlFor=""
                              className="!text-[14px] !font-medium"
                            >
                              Text Colour
                            </label>
                            <ColorPicker
                              onColorChange={handleTextColorChange}
                              value={selectedColor}
                              disabled={role === 'Viewer' || !isEnabled}
                            />
                          </Col>
                        )}
                      </FeatureGate>
                    </Row>
                    <FeatureGate id="custom_branding_share_demo_button_text">
                      {(isEnabled: boolean) => (
                        <div className="flexDiv gap-2">
                          <Button
                            className={'w-auto'}
                            variant="none"
                            onClick={() => {
                              setFieldValue(
                                'button_text',
                                initialValues.button_text
                              );
                              setFieldValue('link', initialValues.link);
                              setSelectedBackColor(
                                getBrandingResponse?.result.background_color
                                  ? {
                                      r: parseInt(
                                        getBrandingResponse.result
                                          .background_color.r
                                      ),
                                      g: parseInt(
                                        getBrandingResponse.result
                                          .background_color.g
                                      ),
                                      b: parseInt(
                                        getBrandingResponse.result
                                          .background_color.b
                                      ),
                                      a:
                                        parseFloat(
                                          getBrandingResponse.result
                                            .background_color.a
                                        ) * 100,
                                    }
                                  : { r: '', g: '', b: '', a: '' }
                              );
                              setSelectedColor(
                                getBrandingResponse?.result.text_color
                                  ? {
                                      r: parseInt(
                                        getBrandingResponse.result.text_color.r
                                      ),
                                      g: parseInt(
                                        getBrandingResponse.result.text_color.g
                                      ),
                                      b: parseInt(
                                        getBrandingResponse.result.text_color.b
                                      ),
                                      a:
                                        parseFloat(
                                          getBrandingResponse.result.text_color
                                            .a
                                        ) * 100,
                                    }
                                  : { r: '', g: '', b: '', a: '' }
                              );
                            }}
                            disabled={
                              role === 'Viewer' ||
                              isDemoButtonsDisabled ||
                              !isEnabled
                            }
                          >
                            Cancel
                          </Button>
                          <Button
                            className={'w-auto'}
                            variant="primary"
                            onClick={() =>
                              saveLogoSection(values, setFieldValue)
                            }
                            // disabled={role==='Viewer' ||updateBrandingLoading}
                            disabled={
                              role === 'Viewer' ||
                              updateBrandingLoading ||
                              isDemoButtonsDisabled ||
                              !isEnabled
                            }
                          >
                            Save
                          </Button>
                        </div>
                      )}
                    </FeatureGate>
                  </Col>
                  <Col
                    sm="6"
                    className="d-flex align-items-center justify-content-end"
                  >
                    <div className="w-full bg-[#e5e5e5] border pt-3 pe-3 rounded-[6px] rounded-br-none">
                      <div className="bg-gray-50 border-t-0 h-full w-full">
                        {/* Top Section */}
                        <div className="px-4 border-b bg-white d-flex justify-content-end align-items-center">
                          <div className="py-3">
                            <button
                              style={{
                                backgroundColor: `rgb(${selectedBackColor.r}, ${selectedBackColor.g}, ${selectedBackColor.b})`,
                                border: `1px dashed rgb(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b})`,
                                color: `rgb(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b})`,
                                padding: '0.3rem 1rem',
                                borderRadius: '4px',
                                fontWeight: 'normal',
                              }}
                              className="text-sm"
                            >
                              {values.button_text
                                ? values.button_text
                                : 'Create Demo'}
                            </button>{' '}
                          </div>
                        </div>

                        {/* Bottom spacer */}
                        <div className="w-full bg-[#fff] py-4 pt-3 pb-0 pe-3">
                          <Image src="../assets/icons/share_btn_img.png" />
                        </div>
                      </div>
                    </div>

                    {/* <Card className="p-3 rounded-[8px] d-flex w-[80%] h-auto justify-content-end align-items-center"> */}
                    {/* <div className="position-relative inline-block">
                    <Image src="../assets/icons/share_btn_image.png" />
                    <div className="absolute w-[auto] h-[45px] watermark_overlay position-absolute top-[23%] right-[6%]">
                      <div>
                        <button
                          style={{
                            backgroundColor: `rgb(${selectedBackColor.r}, ${selectedBackColor.g}, ${selectedBackColor.b})`,
                            border: `1px dashed rgb(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b})`,
                            color: `rgb(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b})`,
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            fontSize: '1rem',
                            fontWeight: 'normal',
                          }}
                        >
                          {values.button_text
                            ? values.button_text
                            : 'Create Demo'}
                        </button>
                      </div>
                    </div>
                  </div> */}

                    {/* </Card> */}
                  </Col>
                </Row>
              </div>
              <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                <Row className="pt-4 items-start">
                  <Col sm="6">
                    <Row>
                      <Col sm="10">
                        <div className="flexDiv gap-3">
                          <H4 className={'text-lg font-medium'}>
                            Call to action Settings (CTA)
                          </H4>
                          {plan && (
                            <Badge
                              className="rounded-[20px] text-[10px] font-normal px-2 text-white 
             bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )}
                        </div>
                        <H6 className="text-xs mb-1">
                          Customise content of the pop up card with demos that
                          you choose to share.
                        </H6>
                      </Col>
                    </Row>

                    <Row className="mb-3 mt-3">
                      <Col sm="10">
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-medium whitespace-nowrap">
                            CTA Content
                          </h4>
                          <div className="flex-grow h-px bg-gray-300"></div>
                        </div>
                      </Col>
                    </Row>
                    <FeatureGate id="custom_branding_call_to_action">
                      {(isEnabled: boolean) => (
                        <Row className="mt-3">
                          <div className="col-10">
                            <label
                              htmlFor="Caption"
                              className="!text-[14px] !font-medium"
                            >
                              Caption
                            </label>
                            <Field
                              name="cta_title"
                              render={() => {
                                const val = values.cta_title || '';
                                const isTooLong = val.length > 50;
                                const isEmptyTouched =
                                  touched.cta_title && val.trim() === '';

                                let errorText = '';
                                if (isTooLong) {
                                  errorText = 'Maximum 50 characters allowed';
                                } else if (isEmptyTouched && errors.cta_title) {
                                  errorText = errors.cta_title;
                                }

                                return (
                                  <>
                                    <TextInput
                                      type="text"
                                      className="mb-1"
                                      placeholder="Call to Action Title"
                                      value={val}
                                      onChange={(e) => {
                                        const inputVal = e.target.value;
                                        if (inputVal.length <= 50) {
                                          handleChange('cta_title')(e);
                                        }
                                      }}
                                      onBlur={() =>
                                        setFieldTouched('cta_title')
                                      }
                                      isValid={
                                        touched.cta_title &&
                                        !errorText &&
                                        val.trim() !== ''
                                      }
                                      isInvalid={
                                        !!errorText && val.trim() !== ''
                                      }
                                      disabled={role === 'Viewer' || !isEnabled}
                                    />
                                    <span className="text-danger !text-xs text-right d-block">
                                      {val.length} /50
                                    </span>
                                    {errorText && val.trim() !== '' && (
                                      <div className="text-danger text-sm mt-1">
                                        {errorText}
                                      </div>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <FeatureGate id="custom_branding_call_to_action">
                      {(isEnabled: boolean) => (
                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="Description"
                              className="!text-[14px] !font-medium"
                            >
                              Description
                            </label>
                            <Field
                              name="cta_description"
                              render={() => {
                                const val = values.cta_description || '';
                                const isTooLong = val.length > 150;
                                const isEmptyTouched =
                                  touched.cta_description && val.trim() === '';

                                let errorText = '';
                                if (isTooLong) {
                                  errorText =
                                    'You are not allowed to enter more than 150 characters';
                                } else if (
                                  isEmptyTouched &&
                                  errors.cta_description
                                ) {
                                  errorText = errors.cta_description;
                                }

                                return (
                                  <>
                                    <TextInput
                                      type="text"
                                      className="mb-1"
                                      placeholder="Call to action description text"
                                      value={val}
                                      onChange={(e) => {
                                        const inputVal = e.target.value;
                                        // Prevent user from typing more than 50 characters
                                        if (inputVal.length <= 150) {
                                          handleChange('cta_description')(e);
                                        }
                                      }}
                                      onBlur={() =>
                                        setFieldTouched('cta_description')
                                      }
                                      isValid={
                                        touched.cta_description &&
                                        !errorText &&
                                        val.trim() !== ''
                                      }
                                      isInvalid={
                                        !!errorText && val.trim() !== ''
                                      }
                                      maxLength={150}
                                      disabled={role === 'Viewer' || !isEnabled}
                                    />
                                    <span className="text-danger !text-xs text-right d-block">
                                      {val.length} /150
                                    </span>
                                    {errorText && val.trim() !== '' && (
                                      <div className="text-danger text-sm mt-1">
                                        {errorText}
                                      </div>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>

                    <Row className="mb-4 mt-4">
                      <Col sm="10">
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-medium whitespace-nowrap">
                            Button
                          </h4>
                          <div className="flex-grow h-px bg-gray-300"></div>
                        </div>
                      </Col>
                    </Row>
                    <FeatureGate id="custom_branding_call_to_action">
                      {(isEnabled: boolean) => (
                        <Row className="">
                          <div className="col-10">
                            <label
                              htmlFor="Button Text"
                              className="!text-[14px] !font-medium"
                            >
                              Button Text
                            </label>
                            <Field
                              name="cta_button_text"
                              render={() => {
                                const val = values.cta_button_text || '';
                                const isTooLong = val.length > 30;
                                const startsWithInvalidChar = /^[^a-zA-Z]/.test(
                                  val
                                ); // Starts with non-letter
                                const isEmptyTouched =
                                  touched.cta_button_text && val.trim() === '';

                                let errorText = '';
                                if (startsWithInvalidChar) {
                                  errorText =
                                    'Should not start with a digit or special character';
                                } else if (isTooLong) {
                                  errorText = 'Only 30 characters are allowed';
                                } else if (
                                  isEmptyTouched &&
                                  errors.cta_button_text
                                ) {
                                  errorText = errors.cta_button_text;
                                }

                                return (
                                  <>
                                    <TextInput
                                      type="text"
                                      placeholder="Get Started"
                                      className="mb-1"
                                      value={val}
                                      onChange={(e) => {
                                        const inputVal = e.target.value;
                                        // Allow only if input is 20 chars or less and does NOT start with special char or digit
                                        if (
                                          inputVal.length <= 30 &&
                                          /^[a-zA-Z]/.test(inputVal) // Starts with letter
                                        ) {
                                          handleChange('cta_button_text')(e);
                                        } else if (inputVal === '') {
                                          handleChange('cta_button_text')(e);
                                        }
                                      }}
                                      onBlur={() =>
                                        setFieldTouched('cta_button_text')
                                      }
                                      isValid={
                                        touched.cta_button_text &&
                                        !errorText &&
                                        val.trim() !== ''
                                      }
                                      isInvalid={
                                        !!errorText && val.trim() !== ''
                                      }
                                      disabled={role === 'Viewer' || !isEnabled}
                                    />
                                    <span className="text-danger !text-xs text-right d-block">
                                      {val.length} /30
                                    </span>
                                    {errorText && val.trim() !== '' && (
                                      <div className="text-danger text-sm mt-1">
                                        {errorText}
                                      </div>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <FeatureGate id="custom_branding_call_to_action">
                      {(isEnabled: boolean) => (
                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="Link"
                              className="!text-[14px] !font-medium"
                            >
                              Link
                            </label>
                            <Field
                              name="cta_button_link"
                              render={() => (
                                <TextInput
                                  type="text"
                                  placeholder="https://example.com"
                                  value={values.cta_button_link}
                                  onChange={handleChange('cta_button_link')}
                                  onBlur={() =>
                                    setFieldTouched('cta_button_link')
                                  }
                                  isValid={
                                    touched.cta_button_link &&
                                    !errors.cta_button_link
                                  }
                                  isInvalid={!!errors.cta_button_link}
                                  disabled={role === 'Viewer' || !isEnabled}
                                />
                              )}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <Row className="mb-3">
                      <FeatureGate id="custom_branding_call_to_action_background_color">
                        {(isEnabled: boolean) => (
                          <Col sm="6">
                            <label
                              htmlFor=""
                              className="!text-[14px] !font-medium"
                            >
                              Background Colour
                            </label>
                            <ColorPicker
                              disabled={role === 'Viewer' || !isEnabled}
                              onColorChange={handleCtaBackColorChange}
                              value={selectedCtaBackColor}
                            />
                          </Col>
                        )}
                      </FeatureGate>
                      <FeatureGate id="custom_branding_call_to_action_text_color">
                        {(isEnabled: boolean) => (
                          <Col sm="6">
                            <label
                              htmlFor=""
                              className="!text-[14px] !font-medium"
                            >
                              Text Colour
                            </label>
                            <ColorPicker
                              disabled={role === 'Viewer' || !isEnabled}
                              onColorChange={handleCtaTextColorChange}
                              value={selectedCtaTextColor}
                            />
                          </Col>
                        )}
                      </FeatureGate>
                    </Row>
                    <FeatureGate id="custom_branding_call_to_action_logo">
                      {(isEnabled: boolean) => (
                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="CTA Logo"
                              className="!text-[14px] !font-medium"
                            >
                              CTA Logo
                            </label>

                            <label className="cursor-pointer inline-block p-[10px] bg-[#f5f5f5] rounded-[8px] w-full border">
                              <div className="flex flex-col items-center justify-center space-y-2 text-gray-600">
                                <Image
                                  src={
                                    values.cta_logo &&
                                    values.cta_logo !== initialValues.cta_logo
                                      ? '../assets/icons/uploaded.png'
                                      : '../assets/icons/upload.png'
                                  }
                                  className="w-5 h-5 m-auto"
                                />
                                <span className="text-black text-[0.75rem] font-medium">
                                  Upload Logo
                                </span>
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  setCtaFileError(null);

                                  if (file) {
                                    const error = validateFile(file);
                                    if (error) {
                                      setCtaFileError(error);
                                      event.target.value = '';
                                      return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const result = e.target?.result as string;
                                      setFieldValue('cta_logo', result);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                                disabled={
                              role === 'Viewer' || !isEnabled
                            }
                              />
                            </label>
                            {ctaFileError && (
                              <p className="text-red-500 text-sm mt-2 text-left">
                                {ctaFileError}
                              </p>
                            )}
                          </div>
                        </Row>
                      )}
                    </FeatureGate>

                    <div className="flexDiv gap-2">
                      <Button
                        className={'w-auto'}
                        variant="none"
                        onClick={() => {
                          setFieldValue('cta_title', initialValues.cta_title);
                          setFieldValue(
                            'cta_description',
                            initialValues.cta_description
                          );
                          setFieldValue(
                            'cta_button_text',
                            initialValues.cta_button_text
                          );
                          setFieldValue(
                            'cta_button_link',
                            initialValues.cta_button_link
                          );
                          setFieldValue('cta_logo', initialValues.cta_logo);
                          setSelectedCtaBackColor(
                            getBrandingResponse?.result
                              .cta_button_background_colour
                              ? {
                                  r: parseInt(
                                    getBrandingResponse.result.cta_button_background_colour.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[1] || ''
                                  ),
                                  g: parseInt(
                                    getBrandingResponse.result.cta_button_background_colour.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[2] || ''
                                  ),
                                  b: parseInt(
                                    getBrandingResponse.result.cta_button_background_colour.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[3] || ''
                                  ),
                                  a: getBrandingResponse.result.cta_button_background_colour.match(
                                    /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                  )?.[4]
                                    ? Math.round(
                                        parseFloat(
                                          getBrandingResponse.result.cta_button_background_colour.match(
                                            /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                          )?.[4] || '1'
                                        ) * 100
                                      )
                                    : 100,
                                }
                              : { r: '', g: '', b: '', a: '' }
                          );
                          setSelectedCtaTextColor(
                            getBrandingResponse?.result.cta_button_text_color
                              ? {
                                  r: parseInt(
                                    getBrandingResponse.result.cta_button_text_color.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[1] || ''
                                  ),
                                  g: parseInt(
                                    getBrandingResponse.result.cta_button_text_color.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[2] || ''
                                  ),
                                  b: parseInt(
                                    getBrandingResponse.result.cta_button_text_color.match(
                                      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                    )?.[3] || ''
                                  ),
                                  a: getBrandingResponse.result.cta_button_text_color.match(
                                    /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                  )?.[4]
                                    ? Math.round(
                                        parseFloat(
                                          getBrandingResponse.result.cta_button_text_color.match(
                                            /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
                                          )?.[4] || '1'
                                        ) * 100
                                      )
                                    : 100,
                                }
                              : { r: '', g: '', b: '', a: '' }
                          );
                        }}
                        disabled={role === 'Viewer' || isCtaButtonsDisabled}
                      >
                        Cancel
                      </Button>

                      <FeatureGate id="custom_branding_call_to_action_save">
                        {(isEnabled: boolean) => (
                          <Button
                            className={'w-auto'}
                            variant="primary"
                            onClick={() =>
                              saveCtaSection(values, setFieldValue)
                            }
                            disabled={
                              role === 'Viewer' ||
                              updateBrandingLoading ||
                              isCtaButtonsDisabled ||
                              !isEnabled
                            }
                          >
                            Save
                          </Button>
                        )}
                      </FeatureGate>
                    </div>
                  </Col>
                  <Col sm="6" className="d-flex align-items-start">
                    <div className="d-flex align-items-center justify-content-center flex-column w-full border p-3 rounded">
                      {/* {values.watermark === 'true' && (
                      <div className="mb-0 p-2 text-center">
                        <H6 className="mb-2">Watermark Preview:</H6>
                        {values.watermark_logo &&
                        values.watermark_logo !== '' ? (
                          <Image
                            src={values.watermark_logo}
                            alt="Watermark logo"
                            style={{
                              maxWidth: '100px',
                              maxHeight: '50px',
                              marginBottom: '0.5rem',
                            }}
                            className="m-auto"
                          />
                        ) : values.watermark_text ? (
                          <H6
                            style={{
                              fontSize: '0.875rem',
                              color: '#666',
                              marginBottom: '0.5rem',
                            }}
                          >
                            {values.watermark_text}
                          </H6>
                        ) : (
                          <H6
                            style={{
                              fontSize: '0.875rem',
                              color: '#999',
                              marginBottom: '0.5rem',
                            }}
                          >
                            No watermark content
                          </H6>
                        )}
                      </div>
                    )} */}

                      {values.cta_logo && values.cta_logo !== '' ? (
                        <Image
                          src={values.cta_logo}
                          alt="CTA logo"
                          className="w-[40px]"
                          style={{
                            maxWidth: '100%',
                            maxHeight: '100px',
                          }}
                        />
                      ) : (
                        <Image
                          src="../assets/icons/logo-icon.png"
                          alt="Default favicon placeholder"
                          className="w-[40px] !h-[40px]"
                          style={{
                            maxWidth: '200px',
                            maxHeight: '60px',
                            opacity: 1.0,
                          }}
                        />
                      )}

                      {(values.cta_title || values.cta_description) && (
                        <div className="text-center">
                          {values.cta_title && (
                            <H4
                              className="!text-lg font-semibold mb-1"
                              style={{ wordBreak: 'break-word' }}
                            >
                              {values.cta_title}
                            </H4>
                          )}
                          {values.cta_description && (
                            <H6
                              className="text-xs text-muted mb-0"
                              style={{ wordBreak: 'break-word' }}
                            >
                              {values.cta_description}
                            </H6>
                          )}
                        </div>
                      )}

                      <div>
                        <button
                          style={{
                            backgroundColor: `rgb(${selectedCtaBackColor.r}, ${selectedCtaBackColor.g}, ${selectedCtaBackColor.b})`,
                            border: `1px dashed rgb(${selectedCtaTextColor.r}, ${selectedCtaTextColor.g}, ${selectedCtaTextColor.b})`,
                            color: `rgb(${selectedCtaTextColor.r}, ${selectedCtaTextColor.g}, ${selectedCtaTextColor.b})`,
                            padding: '0.4rem 1rem',
                            borderRadius: '4px',
                            fontSize: '0.875rem',
                            fontWeight: 'normal',
                          }}
                        >
                          {values.cta_button_text
                            ? values.cta_button_text
                            : 'Get Started'}
                        </button>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                <Row className="pt-4 items-start">
                  <Col sm="6">
                    <Row>
                      <Col sm="10">
                        <div className="flexDiv gap-3">
                          <H4 className={'text-lg font-medium'}>
                            Demo Share page- Favicon
                          </H4>
                          {plan && (
                            <Badge
                              className="rounded-[20px] text-[10px] font-normal px-2 text-white 
             bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )}
                        </div>

                        <H6 className="text-xs">
                          Customize the favicon and title for your shared demos.
                        </H6>
                      </Col>
                    </Row>
                    <FeatureGate id="custom_branding_share_page_favicon_title">
                      {(isEnabled: boolean) => (
                        <Row className="mt-3">
                          <div className="col-10">
                            <label
                              htmlFor="Favicon Title"
                              className="!text-[14px] !font-medium"
                            >
                              Favicon Title
                            </label>
                            <Field
                              name="favicon_title"
                              render={() => {
                                const val = values.favicon_title || '';
                                const isTooLong = val.length > 50;
                                const startsWithInvalidChar = /^[^a-zA-Z]/.test(
                                  val
                                ); // Not starting with a letter
                                const isEmptyTouched =
                                  touched.favicon_title && val.trim() === '';

                                let errorText = '';
                                if (startsWithInvalidChar) {
                                  errorText =
                                    'Should not start with a digit or special character';
                                } else if (isTooLong) {
                                  errorText = 'Only 50 characters are allowed';
                                } else if (
                                  isEmptyTouched &&
                                  errors.favicon_title
                                ) {
                                  errorText = errors.favicon_title;
                                }

                                return (
                                  <>
                                    <TextInput
                                      type="text"
                                      className="mb-1"
                                      placeholder="Favicon Title"
                                      value={val}
                                      onChange={(e) => {
                                        const inputVal = e.target.value;
                                        // Allow empty reset, or text up to 20 chars that starts with a letter
                                        if (
                                          inputVal === '' ||
                                          (inputVal.length <= 50 &&
                                            /^[a-zA-Z]/.test(inputVal))
                                        ) {
                                          handleChange('favicon_title')(e);
                                        }
                                      }}
                                      onBlur={() =>
                                        setFieldTouched('favicon_title')
                                      }
                                      isValid={
                                        touched.favicon_title &&
                                        !errorText &&
                                        val.trim() !== ''
                                      }
                                      isInvalid={
                                        !!errorText && val.trim() !== ''
                                      }
                                      disabled={role === 'Viewer' || !isEnabled}
                                    />
                                    <span className="text-danger !text-xs text-right d-block">
                                      {val.length} /50
                                    </span>
                                    {errorText && val.trim() !== '' && (
                                      <div className="text-danger text-sm mt-1">
                                        {errorText}
                                      </div>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <FeatureGate id="custom_branding_share_page_favicon_logo">
                      {(isEnabled: boolean) => (
                        <Row className="mb-3">
                          <div className="col-10">
                            <label
                              htmlFor="Favicon Logo"
                              className="!text-[14px] !font-medium"
                            >
                              Favicon Logo
                            </label>

                            <label className="cursor-pointer inline-block p-[10px] bg-[#f5f5f5] rounded-[8px] w-full border">
                              <div className="flex flex-col items-center justify-center space-y-2 text-gray-600">
                                <Image
                                  src={
                                    values.favicon_logo &&
                                    values.favicon_logo !==
                                      initialValues.favicon_logo
                                      ? '../assets/icons/uploaded.png'
                                      : '../assets/icons/upload.png'
                                  }
                                  className="w-5 h-5 m-auto"
                                />
                                <span className="text-black text-[0.75rem] font-medium">
                                  Upload Logo
                                </span>
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  setFaviconFileError(null);

                                  if (file) {
                                    const error = validateFile(file);
                                    if (error) {
                                      setFaviconFileError(error);
                                      event.target.value = '';
                                      return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const result = e.target?.result as string;
                                      setFieldValue('favicon_logo', result);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                                disabled={role === 'Viewer' || !isEnabled}
                              />
                            </label>
                            {faviconFileError && (
                              <p className="text-red-500 text-sm mt-2 text-left">
                                {faviconFileError}
                              </p>
                            )}
                          </div>
                        </Row>
                      )}
                    </FeatureGate>
                    <div className="flexDiv gap-2">
                      {/* <Button className={'w-auto'} variant="none"
                    >
                      Cancel
                    </Button> */}
                      <Button
                        className={'w-auto'}
                        variant="none"
                        onClick={() => {
                          setFieldValue(
                            'favicon_title',
                            initialValues.favicon_title
                          );
                          setFieldValue(
                            'favicon_logo',
                            initialValues.favicon_logo
                          );
                        }}
                        disabled={role === 'Viewer' || isFaviconButtonsDisabled}
                      >
                        Cancel
                      </Button>
                      <FeatureGate id="custom_branding_share_demo_button_text">
                        {(isEnabled: boolean) => (
                          <Button
                            className={`w-auto ${
                              isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            variant="primary"
                            onClick={() =>
                              saveFaviconSection(values, setFieldValue)
                            }
                            disabled={
                              role === 'Viewer' ||
                              updateBrandingLoading ||
                              isFaviconButtonsDisabled ||
                              !isEnabled
                            }
                          >
                            Save
                          </Button>
                        )}
                      </FeatureGate>
                    </div>
                  </Col>
                  <Col sm="6" className="\">
                    <div className="w-full bg-secondary-subtle rounded">
                      <div className="w-full h-full">
                        <div className="bg-[#ebebeb] rounded-top rounded-[0px] px-3 d-flex overflow-hidden">
                          <div className="d-flex gap-1 align-items-center justify-content-center">
                            <div
                              className="rounded-circle bg-[#dc3545]"
                              style={{ width: '7px', height: '7px' }}
                            ></div>
                            <div
                              className="rounded-circle bg-[#f2bb4a]"
                              style={{ width: '7px', height: '7px' }}
                            ></div>
                            <div
                              className="rounded-circle bg-[#61c554]"
                              style={{ width: '7px', height: '7px' }}
                            ></div>
                          </div>

                          <div className="d-flex chrome-tab position-relative gap-2 align-items-center justify-content-center bg-white mt-2 px-3 py-1 rounded-top">
                            {values.favicon_logo &&
                            values.favicon_logo !== '' ? (
                              <Image
                                src={values.favicon_logo}
                                alt="Favicon logo"
                                className="w-[15px] h-[15px]"
                                style={{
                                  maxWidth: '100%',
                                  maxHeight: '200px',
                                  height: '16px',
                                  opacity: 0.8,
                                }}
                              />
                            ) : (
                              <Image
                                src="../assets/icons/logo-icon.png"
                                alt="Default favicon placeholder"
                                className="w-[15px] !h-[15px]"
                                style={{
                                  maxWidth: '100%',
                                  maxHeight: '200px',
                                  height: '16px',
                                  opacity: 0.8,
                                }}
                              />
                            )}
                            <div className="text-xs font-semibold text-[#5a5a5a]">
                              {values.favicon_title || 'Favicon Title'}
                            </div>
                          </div>
                        </div>

                        <div
                          className="bg-white w-100"
                          style={{ height: 'auto', paddingTop: '6px' }}
                        >
                          <Image src="../assets/icons/customize_favicon_image.png" />
                        </div>
                      </div>
                    </div>

                    {/* <div className="position-relative inline-block">
                    <Image src="../assets/icons/customize_favicon_image_full.png" />

                    <div className="absolute w-auto watermark_overlay top-[12%] left-[13%] flex flex-col items-center gap-1">
                      <div className="d-flex align-items-center w-[110px] gap-1 justify-content-start">
                        {values.favicon_logo && values.favicon_logo !== '' ? (
                          <Image
                            src={values.favicon_logo}
                            alt="Favicon logo"
                            className="w-[15px] h-[15px]"
                            style={{ maxWidth: '100%', maxHeight: '200px' }}
                          />
                        ) : (
                          <Image
                            src="../assets/icons/image 118.svg"
                            alt="Default favicon placeholder"
                            className="w-[15px] h-[15px]"
                          />
                        )}
                        <p className="text-xs text-[#676767] truncate mb-0 me-1 font-semibold">
                          {values.favicon_title || 'Favicon Title'}
                        </p>
                      </div>
                    </div>
                  </div> */}

                    {/* {values.favicon_logo && values.favicon_logo !== '' ? (
                    <Image
                      src={values.favicon_logo}
                      alt="Favicon logo"
                      style={{ maxWidth: '100%', maxHeight: '200px' }}
                    />
                  ) : (
                    <Image
                      src="../assets/icons/image 118.svg"
                      alt="Default favicon placeholder"
                    />
                  )} */}
                  </Col>
                </Row>
              </div>

              {/* Save All Section */}
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default Branding;
