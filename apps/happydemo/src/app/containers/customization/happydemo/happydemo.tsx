/* eslint-disable @typescript-eslint/no-inferrable-types */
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
import styles from './happydemo.module.scss';
import { useEffect, useState } from 'react';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  defaultCTA,
  defaultHospot,
  getGeneralSettings,
  updateDefaultCTA,
  updateDefaultHospot,
  updateGeneralSettings,
} from '../../../store/customization/actions';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import {
  saveUpdateDefaultCTA,
  saveUpdateDefaultHospot,
  saveUpdateGeneralSettings,
  setUpdateDefaultCTAError,
  setUpdateDefaultHospotError,
  setUpdateGeneralSettingsError,
} from '../../../store/customization/reducer';
import FeatureGate from '../../featureGate/featureGate';
import { Badge } from 'react-bootstrap';
/* eslint-disable-next-line */
export interface HappydemoProps {}

const SettingsSchema = Yup.object().shape({
  showNavigation: Yup.boolean(),
  showText: Yup.boolean(),
  hotspotTransparency: Yup.string(),
  backgroundColor: Yup.string(),
  textColor: Yup.string(),
});

const CallToActionSchema = Yup.object().shape({
  enableCallToAction: Yup.boolean(),
  theme: Yup.string(),
  heading: Yup.string(),
  description: Yup.string(),
  buttonText: Yup.string(),
  backgroundColor: Yup.string(),
  textColor: Yup.string(),
  link: Yup.string(),
});

const GeneralSettingsSchema = Yup.object().shape({
  BrowserBar: Yup.boolean(),
  DarkModeBrowserBar: Yup.boolean(),
  ProgressBar: Yup.boolean(),
});

export function Happydemo(props: HappydemoProps) {
  const role = localStorage.getItem('WSrole');
  const { session, logout } = useAuth();

  const [showInvite, setShowInvite] = useState(false);
  const { toast } = useToast();
  const navigation = useNavigate();
  const dispatch = useAppDispatch();
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const defaultctaErrorDetails = useAppSelector(
    (state) => state.customizationReducer.defaultctaErrorDetails
  );
  const defaultctaLoading = useAppSelector(
    (state) => state.customizationReducer.defaultctaLoading
  );
  const defaultctaResponse = useAppSelector(
    (state) => state.customizationReducer.defaultctaResponse
  );
  const defaultHospotErrorDetails = useAppSelector(
    (state) => state.customizationReducer.defaultHospotErrorDetails
  );
  const defaultHospotLoading = useAppSelector(
    (state) => state.customizationReducer.defaultHospotLoading
  );
  const defaultHospotResponse = useAppSelector(
    (state) => state.customizationReducer.defaultHospotResponse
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
  const updateDefaultCTAError = useAppSelector(
    (state: any) => state.customizationReducer.updateDefaultCTAError
  );
  const updateDefaultCTALoading = useAppSelector(
    (state) => state.customizationReducer.updateDefaultCTALoading
  );
  const updateDefaultCTAResponse = useAppSelector(
    (state) => state.customizationReducer.updateDefaultCTAResponse
  );
  const getGeneralSettingsErrorDetails = useAppSelector(
    (state) => state.customizationReducer.getGeneralSettingsErrorDetails
  );
  const getGeneralSettingsLoading = useAppSelector(
    (state) => state.customizationReducer.getGeneralSettingsLoading
  );
  const getGeneralSettingsResponse = useAppSelector(
    (state) => state.customizationReducer.getGeneralSettingsResponse
  );
  const updateGeneralSettingsErrorDetails = useAppSelector(
    (state: any) => state.customizationReducer.updateGeneralSettingsErrorDetails
  );
  const updateGeneralSettingsLoading = useAppSelector(
    (state) => state.customizationReducer.updateGeneralSettingsLoading
  );
  const updateGeneralSettingsResponse = useAppSelector(
    (state) => state.customizationReducer.updateGeneralSettingsResponse
  );
  const [theme, setTheme] = useState('black');
  const [initialValues, setInitialValues] = useState({
    showNavigation: false,
    showText: false,
    hotspotTransparency: '',
    backgroundColor: '',
    textColor: '',
  });
  const [initialValuesCTA, setInitialValuesCTA] = useState({
    enableCallToAction: false,
    theme: '',
    heading: '',
    description: '',
    buttonText: '',
    backgroundColor: '',
    textColor: '',
    link: '',
  });
  const [initialValuesGeneral, setInitialValuesGeneral] = useState({
    BrowserBar: false,
    DarkModeBrowserBar: false,
    ProgressBar: false,
  });
  const [selectedBackColor, setSelectedBackColor] = useState({
    r: 241,
    g: 112,
    b: 19,
    a: 100,
  });
  const [selectedColor, setSelectedColor] = useState({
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
    setSelectedColor(color);
  };

  const [selectedBackColor1, setSelectedBackColor1] = useState({
    r: 241,
    g: 112,
    b: 19,
    a: 100,
  });
  const [selectedColor1, setSelectedColor1] = useState({
    r: 241,
    g: 112,
    b: 19,
    a: 100,
  });
  const handleBackColorChange1 = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedBackColor1({
      r: color.r,
      g: color.g,
      b: color.b,
      a: Math.round(color.a), // Ensure alpha is rounded
    });
  };
  const handleTextColorChange1 = (color: {
    r: number;
    g: number;
    b: number;
    a: number;
  }) => {
    setSelectedColor1({
      r: color.r,
      g: color.g,
      b: color.b,
      a: Math.round(color.a), // Ensure alpha is rounded
    });
  };

  useEffect(() => {
    if (
      !defaultctaResponse &&
      !defaultctaErrorDetails &&
      !defaultctaLoading &&
      session
    ) {
      dispatch(defaultCTA(session.access_token));
    }
    if (
      !updateDefaultCTALoading &&
      (updateDefaultCTAResponse || updateDefaultCTAError) &&
      session
    ) {
      if (updateDefaultCTAResponse && !updateDefaultCTAError) {
        dispatch(defaultCTA(session.access_token));
        dispatch(saveUpdateDefaultCTA(null as any));
        toast({
          variant: 'default',
          title: 'Default hotspot settings has beed updated successfully!',
          duration: 2000
        });
      }
      if (updateDefaultCTAError) {
        dispatch(setUpdateDefaultCTAError(null as any));
        toast({
          variant: 'destructive',
          title: updateDefaultCTAError,
          duration: 2000
        });
      }
    }
    if (
      !defaultHospotErrorDetails &&
      !defaultHospotLoading &&
      !defaultHospotResponse &&
      session
    ) {
      dispatch(
        defaultHospot(
          session.access_token,
          getUserDetailsResponse?.defaultWorkspace.id
        )
      );
    }
    if (
      !updateDefaultHospotLoading &&
      (updateDefaultHospotResponse || updateDefaultHospotErrorDetails) &&
      session
    ) {
      if (updateDefaultHospotResponse && !updateDefaultHospotErrorDetails) {
        dispatch(
          defaultHospot(
            session.access_token,
            getUserDetailsResponse?.defaultWorkspace.id
          )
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

    console.log(JSON.stringify(updateDefaultHospotErrorDetails, null, 2));

    if (
      defaultHospotResponse &&
      !defaultHospotLoading &&
      !defaultHospotErrorDetails
    ) {
      setInitialValues((prevValues) => ({
        ...prevValues,
        showNavigation: Boolean(defaultHospotResponse.data.showNavigation),
        showText: Boolean(defaultHospotResponse.data.showText),
        hotspotTransparency:
          defaultHospotResponse.data.hotspotTransparency.toString(),
        backgroundColor: defaultHospotResponse.data.backgroundColor,
        textColor: defaultHospotResponse.data.textColor,
      }));
      setSelectedBackColor({
        r: defaultHospotResponse.data.backgroundColor.r,
        g: defaultHospotResponse.data.backgroundColor.g,
        b: defaultHospotResponse.data.backgroundColor.b,
        a: defaultHospotResponse.data.backgroundColor.a,
      });
      const bgColorMatch = defaultHospotResponse.data.backgroundColor.match(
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
      const textColorMatch = defaultHospotResponse.data.textColor.match(
        /rgba?\((\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)/
      );
      if (textColorMatch) {
        setSelectedColor({
          r: parseInt(textColorMatch[1]),
          g: parseInt(textColorMatch[2]),
          b: parseInt(textColorMatch[3]),
          a: parseInt(textColorMatch[4]),
        });
      }
    }

    if (defaultctaResponse && !defaultctaLoading && !defaultctaErrorDetails) {
      setInitialValuesCTA((prevValues) => ({
        ...prevValues,
        enableCallToAction: Boolean(defaultctaResponse.data.enableCallToAction),
        theme: defaultctaResponse.data.theme,
        heading: defaultctaResponse.data.heading,
        description: defaultctaResponse.data.description,
        buttonText: defaultctaResponse.data.buttonText,
        backgroundColor: defaultctaResponse.data.backgroundColor,
        textColor: defaultctaResponse.data.textColor,
        link: defaultctaResponse.data.link,
      }));
      // Parse background color using regex to handle both rgba(r,g,b,a) and rgb(r,g,b) formats
      const bgColorMatch = defaultctaResponse.data.backgroundColor.match(
        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
      );
      if (bgColorMatch) {
        setSelectedBackColor1({
          r: parseInt(bgColorMatch[1]),
          g: parseInt(bgColorMatch[2]),
          b: parseInt(bgColorMatch[3]),
          a: bgColorMatch[4]
            ? Math.round(parseFloat(bgColorMatch[4]) * 100)
            : 100, // Convert alpha to 0-100 range
        });
        console.log('selectedBackColor1', selectedBackColor1);
      }

      // Parse text color similarly
      const textColorMatch = defaultctaResponse.data.textColor.match(
        /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
      );
      if (textColorMatch) {
        setSelectedColor1({
          r: parseInt(textColorMatch[1]),
          g: parseInt(textColorMatch[2]),
          b: parseInt(textColorMatch[3]),
          a: textColorMatch[4]
            ? Math.round(parseFloat(textColorMatch[4]) * 100)
            : 100, // Convert alpha to 0-100 range
        });
        console.log('selectedColor1', selectedColor1);
      }
    }

    if (
      !getGeneralSettingsLoading &&
      !getGeneralSettingsResponse &&
      !getGeneralSettingsErrorDetails &&
      session
    ) {
      dispatch(getGeneralSettings(session.access_token));
    }
    if (
      getGeneralSettingsResponse &&
      !getGeneralSettingsLoading &&
      !getGeneralSettingsErrorDetails
    ) {
      setInitialValuesGeneral((prevValues) => ({
        ...prevValues,
        BrowserBar: Boolean(getGeneralSettingsResponse.browserBar),
        DarkModeBrowserBar: Boolean(getGeneralSettingsResponse.darkMode),
        ProgressBar: Boolean(getGeneralSettingsResponse.progressBar),
      }));
    }

    if (
      !updateGeneralSettingsLoading &&
      (updateGeneralSettingsResponse || updateGeneralSettingsErrorDetails) &&
      session
    ) {
      if (updateGeneralSettingsResponse && !updateGeneralSettingsErrorDetails) {
        dispatch(getGeneralSettings(session.access_token));
        dispatch(saveUpdateGeneralSettings(null as any));
        toast({
          variant: 'default',
          title: 'General settings has beed updated successfully!',
          duration: 2000
        });
      }
      if (updateGeneralSettingsErrorDetails) {
        dispatch(setUpdateGeneralSettingsError(null as any));
        toast({
          variant: 'destructive',
          title: updateGeneralSettingsErrorDetails,
          duration: 2000
        });
      }
    }
  }, [
    defaultctaResponse,
    defaultctaErrorDetails,
    defaultctaLoading,
    defaultHospotErrorDetails,
    defaultHospotLoading,
    defaultHospotResponse,
    updateDefaultHospotResponse,
    updateDefaultHospotErrorDetails,
    updateDefaultHospotLoading,
    updateDefaultCTAResponse,
    updateDefaultCTALoading,
    updateDefaultCTAError,
    getGeneralSettingsErrorDetails,
    getGeneralSettingsLoading,
    getGeneralSettingsResponse,
    updateGeneralSettingsErrorDetails,
    updateGeneralSettingsLoading,
    updateGeneralSettingsResponse,
  ]);

  const getRGBAColor = (opacity: number = 1) => {
    if (!selectedBackColor1) return 'none';
    return `rgb(${selectedBackColor1.r}, ${selectedBackColor1.g}, ${selectedBackColor1.b})`;
  };

  const getRGBAColorText = (opacity: number = 1) => {
    if (!selectedColor1) return 'none';
    return `rgb(${selectedColor1.r}, ${selectedColor1.g}, ${selectedColor1.b})`;
  };

  const closeShowInvite = () => {
    setShowInvite(false);
    navigation('/customization');
  };

  return defaultctaLoading || defaultHospotLoading ? (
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
          return (
            <Form>
              <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full">
                <Row className="">
                  <Col sm="4">
                    <div className="d-flex flex-row gap-3 mb-2">
                      <H4 className={'text-lg font-medium'}>
                        Default hotspot settings
                      </H4>
                    </div>
                    <H6 className="text-xs">
                      Change the color of the hotspot to match your brand.
                    </H6>
                    <Row className="mb-3">
                      <Col sm="6">
                        <label htmlFor="" className="!text-[14px] !font-medium">
                          Background Colour
                        </label>
                        <FeatureGate id="default_hotspot_setting_background_color">
                          {(isEnabled: boolean) => (
                            <ColorPicker
                              value={selectedBackColor}
                              onColorChange={handleBackColorChange}
                              disabled={role==='Viewer' ||!isEnabled}
                            />
                          )}
                        </FeatureGate>
                      </Col>
                      <Col sm="6">
                        <label htmlFor="" className="!text-[14px] !font-medium">
                          Text Colour
                        </label>
                        <FeatureGate id="default_hotspot_setting_text_color">
                          {(isEnabled: boolean) => (
                            <ColorPicker
                              onColorChange={handleTextColorChange}
                              value={selectedColor}
                              disabled={role==='Viewer' ||!isEnabled}
                            />
                          )}
                        </FeatureGate>
                      </Col>
                    </Row>

                    <label
                      htmlFor="Hotspot transparency"
                      className="!text-[14px] !font-medium"
                    >
                      Hotspot transparency
                    </label>
                    <FeatureGate id="default_hotspot_setting_transparency">
                      {(isEnabled: boolean) => (
                        <div className="flex gap-1 mb-3">
                          {[50, 60, 70, 80, 90, 100].map((percent) => (
                            <span
                              key={percent}
                              className={`px-3 py-1 rounded border-2 transition-all
                                  ${
                                    isEnabled || (role!=='Viewer')
                                      ? 'cursor-pointer hover:bg-[#9D4EDD] hover:border-[#9D4EDD]'
                                      : 'cursor-not-allowed opacity-50'
                                  }
                                  ${
                                    values.hotspotTransparency ===
                                    percent.toString()
                                      ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                                      : 'border-[#9D4EDD] bg-transparent text-[#676767]'
                                  }
                                `}
                              onClick={() => {
                                if (!isEnabled || role==='Viewer') return; // block selection
                                setFieldValue(
                                  'hotspotTransparency',
                                  percent.toString()
                                );
                              }}
                            >
                              {percent}%
                            </span>
                          ))}
                        </div>
                      )}
                    </FeatureGate>

                    <div className="flexDiv mb-4">
                      <Button
                        className={'!w-[100px] !h-[40px]'}
                        variant="none"
                        onClick={closeShowInvite}
                      >
                        Cancel
                      </Button>
                      <FeatureGate id="default_hotspot_setting_background_color">
                        {(isEnabled: boolean) =>
                          isEnabled ? (
                            <Button
                              className={'!w-[100px] !h-[40px] !border-[#ff6f00]  opacity-1 disabled:cursor-not-allowed disabled:opacity-50 !bg-[#ff6f00]'}
                              variant="primary"
                              loading={updateDefaultHospotLoading}
                              onClick={() => {
                                const formattedData = {
                                  showNavigation: values.showNavigation,
                                  showText: values.showText,
                                  hotspotTransparency: parseInt(
                                    values.hotspotTransparency
                                  ),
                                  backgroundColor: `rgba(${selectedBackColor.r},${selectedBackColor.g},${selectedBackColor.b},${selectedBackColor.a})`,
                                  textColor: `rgba(${selectedColor.r},${selectedColor.g},${selectedColor.b},${selectedColor.a})`,
                                };
                                const workSpaceId =
                                  getUserDetailsResponse?.defaultWorkspace.id;
                                dispatch(
                                  updateDefaultHospot(
                                    session.access_token,
                                    formattedData,
                                    workSpaceId
                                  )
                                );
                              }}
                              disabled={role==='Viewer'}
                            >
                              Save
                            </Button>
                          ) : (
                            <Badge
                              className="rounded-[6px] text-[0.875rem] font-normal ps-3 pe-3 pt-0 pb-0 text-white bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[35px] leading-[35px] cursor-pointer"
                              onClick={() => navigation('/billing')}
                            >
                              Upgrade
                            </Badge>
                          )
                        }
                      </FeatureGate>
                    </div>
                  </Col>
                  <Col
                    sm="8"
                    className="d-flex align-items-center justify-content-end"
                    style={{ marginLeft: '10%', width: '56%' }}
                  >
                    <div className="w-[80%] h-[300px] rounded-lg bg-[#F9F6F4] relative">
                      <ImgColor
                        className="absolute bottom-[10px] left-[35px]"
                        bg={selectedBackColor}
                        textColor={selectedColor}
                        transparency={values.hotspotTransparency}
                      />
                    </div>
                  </Col>
                </Row>
              </div>
            </Form>
          );
        }}
      </Formik>
      {/* <Formik
        initialValues={initialValuesCTA}
        enableReinitialize
        validationSchema={CallToActionSchema}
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
          return (
            <Form>
              <Row className="border border-[#CCCBC8] rounded-[8px] mb-2 p-2 pt-3">
                <Col sm="4">
                  <H4 className={'text-lg font-medium'}>
                    Default Call-to-Action settings
                  </H4>
                  <H6>
                    Add default call-to-action to every happydemo your team
                    creates.
                  </H6>
                  <div className="d-flex flex-row gap-2 mb-3">
                    <ToggleSwitch
                      name="enableCallToAction"
                      checked={Boolean(values.enableCallToAction)} // ensure boolean
                      onChange={(e) => {
                        setFieldValue('enableCallToAction', e.target.checked);
                      }}
                      id="enableCallToAction"
                    />
                    <label
                      htmlFor="enableCallToAction"
                      className="!text-[14px] !font-medium"
                    >
                      Enable Call-to-Action
                    </label>
                  </div>
                  <label
                    htmlFor="Theme"
                    className="mb-3 !text-[14px] !font-medium"
                  >
                    Theme
                  </label>
                  <div className="d-flex flex-row align-items-center gap-4 mb-3">
                    <Image
                      src="../assets/icons/Group 1947.svg"
                      className={
                        theme === 'black'
                          ? 'rounded-[10px] border-2 border-[#9D4EDD]'
                          : ''
                      }
                      onClick={() => setTheme('black')}
                    />
                    <Image
                      src="../assets/icons/Group 1959.svg"
                      className={
                        theme === 'white'
                          ? 'rounded-[10px] border-2 border-[#9D4EDD]'
                          : ''
                      }
                      onClick={() => setTheme('white')}
                    />
                  </div>
                  <Row className=" mt-3">
                    <div className="col-12  mb-3">
                      <label
                        htmlFor="Heading"
                        className="!text-[14px] !font-medium"
                      >
                        Heading
                      </label>
                      <Field
                        name="heading"
                        render={() => (
                          <TextInput
                            type="text"
                            placeholder="Heading"
                            value={values.heading}
                            onChange={handleChange('heading')}
                            onBlur={() => setFieldTouched('heading')}
                            isValid={touched.heading && !errors.heading}
                            isInvalid={!!errors.heading}
                          />
                        )}
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label
                        htmlFor="Description"
                        className="!text-[14px] !font-medium"
                      >
                        Description
                      </label>
                      <Field
                        name="description"
                        render={() => (
                          <TextInput
                            type="text"
                            placeholder="Description"
                            value={values.description}
                            onChange={handleChange('description')}
                            onBlur={() => setFieldTouched('description')}
                            isValid={touched.description && !errors.description}
                            isInvalid={!!errors.description}
                          />
                        )}
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label
                        htmlFor="Button Text"
                        className="!text-[14px] !font-medium"
                      >
                        Button Text
                      </label>
                      <Field
                        name="buttonText"
                        render={() => (
                          <TextInput
                            type="text"
                            placeholder="Button Text"
                            value={values.buttonText}
                            onChange={handleChange('buttonText')}
                            onBlur={() => setFieldTouched('buttonText')}
                            isValid={touched.buttonText && !errors.buttonText}
                            isInvalid={!!errors.buttonText}
                          />
                        )}
                      />
                    </div>
                    <div className="col-12 mb-3">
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
                            placeholder="https://happydemo.com"
                            value={values.link}
                            onChange={handleChange('link')}
                            onBlur={() => setFieldTouched('link')}
                            isValid={touched.link && !errors.link}
                            isInvalid={!!errors.link}
                          />
                        )}
                      />
                    </div>
                  </Row>
                  <Row className="mb-3">
                    <Col sm="6">
                      <label htmlFor="" className="!text-[14px] !font-medium">
                        Background Colour
                      </label>
                      <ColorPicker
                        onColorChange={handleBackColorChange1}
                        value={selectedBackColor1}
                      />
                    </Col>
                    <Col sm="6">
                      <label htmlFor="" className="!text-[14px] !font-medium">
                        Text Colour
                      </label>
                      <ColorPicker
                        onColorChange={handleTextColorChange1}
                        value={selectedColor1}
                      />
                    </Col>
                  </Row>
                  <div className="flexDiv mb-4">
                    <Button className={'!w-[100px] !h-[40px]'} variant="none">
                      Cancel
                    </Button>
                    <Button
                      className={'!w-[100px] !h-[40px]'}
                      variant="primary"
                      loading={updateDefaultCTALoading}
                      onClick={() => {
                        const formattedData = {
                          enableCallToAction: values.enableCallToAction,
                          theme: theme,
                          heading: values.heading,
                          description: values.description,
                          buttonText: values.buttonText,
                          backgroundColor: `rgba(${selectedBackColor1.r},${selectedBackColor1.g
                            },${selectedBackColor1.b},${selectedBackColor1.a / 100
                            })`, // Convert alpha back to 0-1 range
                          textColor: `rgba(${selectedColor1.r},${selectedColor1.g
                            },${selectedColor1.b},${selectedColor1.a / 100})`, // Convert alpha back to 0-1 range
                          link: values.link,
                        };
                        dispatch(
                          updateDefaultCTA(session.access_token, formattedData)
                        );
                      }}
                    >
                      Save
                    </Button>
                  </div>
                </Col>
                <Col
                  sm="8"
                  className="d-flex align-items-center justify-content-end"
                >
                  <Card className="border-1 border-[#CCCBC8] !h-[700px] w-[80%] rounded-[10px] flex flex-column align-items-strat gap-0">
                    <div className="d-flex flex-row justify-content-center h-[10%] align-items-center bg-[#FF6D00] p-2 rounded-t-[10px] text-white text-base font-medium">
                      New Demo
                    </div>
                    <div className="p-2 rounded-b-[10px] h-[90%] w-full mainContent d-flex flex-column justify-content-center align-items-center">
                      <div className="bg-[#717171] rounded-[4px] w-[70%] p-2 mb-2 d-flex justify-content-center align-items-center ">
                        <TextInput
                          placeholder="Text"
                          className="text-white !text-2xl font-medium bg-transparent border-0 w-full text-center placeholder:text-white placeholder:text-base"
                          value={values.heading}
                          disabled
                        />
                      </div>
                      <div className="bg-[#717171] rounded-[4px] w-[70%] mb-3 d-flex justify-content-center align-items-center ">
                        <TextInput
                          placeholder="Text"
                          className="text-white !text-xl font-medium bg-transparent border-0 w-full text-center placeholder:text-white placeholder:text-base"
                          value={values.description}
                          disabled
                        />
                      </div>
                      <div
                        style={{
                          backgroundColor: getRGBAColor(1), // Use the helper function with full opacity
                          color: getRGBAColorText(1),
                          padding: '8px 16px',
                          borderRadius: '4px',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '8px',
                        }}
                      >
                        {values.buttonText ? values.buttonText : 'Get Started'}
                        <Image src="../assets/icons/edit-svgrepo-com 11.svg" />
                      </div>
                      <button className="bg-[#717171] border-1 border-dashed border-[#FFFFFF] text-base font-normal text-white px-4 py-2 rounded-[4px]">
                        {values.link ? values.link : 'Add Button'}
                      </button>
                    </div>
                  </Card>
                </Col>
              </Row>
            </Form>
          );
        }}
      </Formik> */}
      {/* <Formik
        initialValues={initialValuesGeneral}
        enableReinitialize
        validationSchema={GeneralSettingsSchema}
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
          return (
            <Form>
              <Row className="pt-3 border border-[#CCCBC8] rounded-[8px] mb-2 p-2">
                <Col sm="4">
                  <H4 className={'text-lg font-medium'}>General settings</H4>
                  <div>
                    <div className="flexDiv">
                      <label
                        htmlFor="BrowserBar"
                        className="!text-[14px] !font-medium"
                      >
                        Browser Bar
                      </label>
                      <ToggleSwitch
                        id="BrowserBar"
                        name="BrowserBar"
                        checked={Boolean(values.BrowserBar)}
                        onChange={(e) =>
                          setFieldValue('BrowserBar', e.target.checked)
                        }
                      />
                    </div>
                    <H6>
                      If enabled, a browser bar is shown at the top of the demo.
                    </H6>
                  </div>
                  <div>
                    <div className="flexDiv">
                      <label
                        htmlFor="Dark-Mode"
                        className="!text-[14px] !font-medium"
                      >
                        Dark Mode - Browser Bar
                      </label>
                      <ToggleSwitch
                        id="Dark-Mode"
                        name="DarkModeBrowserBar"
                        checked={Boolean(values.DarkModeBrowserBar)}
                        onChange={(e) =>
                          setFieldValue('DarkModeBrowserBar', e.target.checked)
                        }
                      />
                    </div>
                    <H6>
                      If enabled, the browser bar will be shown in dark mode.
                    </H6>
                  </div>
                  <div>
                    <div className="flexDiv">
                      <label
                        htmlFor="Progress-Bar"
                        className="!text-[14px] !font-medium"
                      >
                        Progress Bar
                      </label>
                      <ToggleSwitch
                        id="Progress-Bar"
                        name="ProgressBar"
                        checked={Boolean(values.ProgressBar)}
                        onChange={(e) =>
                          setFieldValue('ProgressBar', e.target.checked)
                        }
                      />
                    </div>
                    <H6>
                      If enabled, a progress bar is shown at the bottom of the
                      demo. The progress bar will automatically be disabled if
                      there are more than 25 steps.
                    </H6>
                  </div>
                  <div className="flexNewDiv justify-content-between">
                    <Button className={'!w-[100px] !h-[40px]'} variant="none">
                      Cancel
                    </Button>
                    <Button
                      className={'!w-[100px] !h-[40px]'}
                      variant="primary"
                      loading={updateGeneralSettingsLoading}
                      onClick={() => {
                        const formattedData = {
                          BrowserBar: values.BrowserBar,
                          DarkModeBrowserBar: values.DarkModeBrowserBar,
                          ProgressBar: values.ProgressBar,
                        };
                        dispatch(
                          updateGeneralSettings(
                            session.access_token,
                            formattedData
                          )
                        );
                      }}
                    >
                      Save
                    </Button>
                  </div>
                </Col>
                <Col
                  sm="8"
                  className="d-flex align-items-center justify-content-end"
                >
                  <div className="d-flex flex-column gap-5 w-[80%]">
                    <Image src="../assets/icons/image 120.png" />
                    <Image src="../assets/icons/image 121.png" />
                  </div>
                </Col>
              </Row>
            </Form>
          );
        }}
      </Formik> */}
    </div>
  );
}

export default Happydemo;

const ImgColor = ({
  className,
  bg,
  textColor,
  transparency = '100', // default to 100%
}: {
  className?: string;
  bg?: any;
  textColor?: any;
  transparency?: string;
}) => {
  const opacityLevel = parseInt(transparency) / 100;

  const getRGBAColor = (alpha: number = 1) => {
    if (!bg) return 'none';
    return `rgba(${bg.r}, ${bg.g}, ${bg.b}, ${Math.min(
      alpha * opacityLevel,
      1
    )})`;
  };

  const getRGBAColorText = (alpha: number = 1) => {
    if (!textColor) return 'none';
    return `rgba(${textColor.r}, ${textColor.g}, ${textColor.b}, ${Math.min(
      alpha * opacityLevel,
      1
    )})`;
  };

  return (
    <svg
      width="301"
      className={className}
      height="125"
      viewBox="0 0 301 125"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32.6863" cy="57.9734" r="32.4227" fill={getRGBAColor(1)} />
      <circle cx="32.6865" cy="57.9736" r="21.9072" fill={getRGBAColor(0.5)} />
      <circle cx="32.6867" cy="57.9738" r="11.3917" fill={getRGBAColor(0.2)} />
      <circle cx="32.6867" cy="57.9738" r="11.3917" fill={getRGBAColor(1)} />
      <g filter="url(#filter0_d_111_65852)">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M109.845 5.39453C102.561 5.39453 96.6568 11.2991 96.6568 18.5828V49.083L79.1309 59.6075L96.6568 70.1321V100.866C96.6568 108.15 102.561 114.054 109.845 114.054H279.757C287.041 114.054 292.945 108.15 292.945 100.866V18.5828C292.945 11.2991 287.041 5.39453 279.757 5.39453H109.845Z"
          fill={getRGBAColor(1)}
        />
      </g>
      <path
        d="M114.28 85.2055H119.906V86.523H115.775V88.7545H119.764V90.0482H115.775V92.3153H120.001V93.6328H114.28V85.2055ZM127.137 85.2055V93.6328H125.749L125.713 92.7426C125.357 93.3954 124.704 93.7752 123.778 93.7752C121.998 93.7752 121.12 92.2797 121.12 90.4874C121.12 88.6951 121.998 87.1996 123.778 87.1996C124.657 87.1996 125.298 87.5438 125.666 88.1847V85.2055H127.137ZM122.627 90.4874C122.627 91.5675 123.102 92.5646 124.194 92.5646C125.298 92.5646 125.76 91.5675 125.76 90.4874C125.76 89.3598 125.298 88.3628 124.194 88.3628C123.09 88.3628 122.627 89.3598 122.627 90.4874ZM128.755 87.342H130.227V93.6328H128.755V87.342ZM128.732 86.4518V85.2055H130.263V86.4518H128.732ZM132.307 85.9177H133.779V87.342H135.44V88.4933H133.779V91.7218C133.779 92.2203 134.016 92.4696 134.491 92.4696H135.44V93.6328H134.265C132.983 93.6328 132.307 92.98 132.307 91.7218V88.4933H131.322V87.342H132.307V85.9177Z"
        fill={getRGBAColorText(1)}
      />
      <path d="M253.513 86.9453C253.059 86.9453 252.691 87.3131 252.691 87.7668C252.691 88.2205 253.059 88.5884 253.513 88.5884V86.9453ZM253.513 88.5884H271.039V86.9453H253.513V88.5884Z" />
      <path
        d="M264.467 81.1953L271.039 87.7675L264.467 94.3396"
        stroke="white"
        stroke-width="1.73096"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <defs>
        <filter
          id="filter0_d_111_65852"
          x="71.2179"
          y="0.119227"
          width="229.64"
          height="124.486"
          filterUnits="userSpaceOnUse"
          color-interpolation-filters="sRGB"
        >
          <feFlood flood-opacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2.63765" />
          <feGaussianBlur stdDeviation="3.95648" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_111_65852"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_111_65852"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  );
};
