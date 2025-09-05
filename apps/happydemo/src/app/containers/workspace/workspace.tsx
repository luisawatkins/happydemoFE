/* eslint-disable react-hooks/exhaustive-deps */
import {
  Button,
  Card,
  Checkbox,
  Col,
  Container,
  H1,
  H4,
  H5,
  H6,
  Image,
  Row,
  Select,
  TextInput,
  useToast,
} from '@hd/ui-components';
import styles from './workspace.module.scss';
import { useEffect, useState } from 'react';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  FetchAddRole,
  FetchCreateWorkSpaceReq,
} from '../../store/account/actions';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import { setCreateWorkspaceError } from '../../store/account/reducer';
import { Background } from '@xyflow/react';

/* eslint-disable-next-line */
export interface WorkspaceProps { }

// Updated validation schema to include conditional validation for "other" field
const DashboardSchema = Yup.object().shape({
  workspaceName: Yup.string()
    .required('Workspace Name is required')
    .matches(
      /^[a-zA-Z0-9.@]+(?:\s[a-zA-Z0-9.@]+)*$/,
      'Workspace Name can only contain letters, numbers, periods, @ symbol, and single spaces between words'
    )
    .test('no-special-chars', 'Only letters, numbers, periods, @ symbol allowed', (value) => {
      if (!value) return false;
      return !/[^a-zA-Z0-9.@\s]/.test(value);
    })
    .test('no-spaces-ends', 'Cannot have spaces at start or end', (value) => {
      if (!value) return false;
      return !value.startsWith(' ') && !value.endsWith(' ');
    })
    .min(4, 'Workspace Name must be at least 4 characters long')
    .max(50, 'Workspace Name cannot be more than 50 characters long'),
  teamSize: Yup.string()
    .required('Please select your team size')
    .test('valid-team-size', 'Please select a valid team size', (value) => {
      if (!value) return false;
      const validTeamSizes = ['0 - 10', '11 - 50', '51 - 100', '101 - 250', '251+'];
      return validTeamSizes.includes(value);
    }),
  industries: Yup.string()
    .required('Please select your industry')
    .test('valid-industry', 'Please select a valid industry', (value) => {
      return Boolean(value && value.length > 0);
    }),
  aboutUs: Yup.string()
    .required('Please tell us how you heard about us')
    .test('valid-about-us', 'Please select a valid option', (value) => {
      if (!value) return false;
      const validSources = ['Google Search', 'Mouth of word', 'Advertisement', 'Social Media'];
      return validSources.includes(value);
    }),
  role: Yup.string().required('Role is required').optional(),
  otherPlanToUse: Yup.string().when('planToUse', {
    is: 'Other',
    then: (schema) => schema.required('Please specify your plan to use'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export function Workspace(props: WorkspaceProps) {
  const { toast } = useToast();
  const [showOther, setShowOther] = useState(false);
  const [hasShownErrorOnce, setHasShownErrorOnce] = useState(false);
  const [showNextStep, setShowNextStep] = useState(false);
  const navigation = useNavigate();
  const { session } = useAuth();
  const dispatch = useAppDispatch();

  const createWorkspaceError = useAppSelector(
    (state: any) => state.accountReducer.createWorkspaceError
  );
  const createWorkspaceResponse = useAppSelector(
    (state) => state.accountReducer.createWorkspaceResponse
  );
  const createWorkspaceloading = useAppSelector(
    (state) => state.accountReducer.createWorkspaceloading
  );

  useEffect(() => {
    if (
      (createWorkspaceResponse || createWorkspaceError) &&
      !createWorkspaceloading
    ) {
      if (createWorkspaceError) {
        dispatch(setCreateWorkspaceError(null as any));
        toast({
          variant: 'destructive',
          title: createWorkspaceError,
          duration: 2000
        });
      }
    }
  }, [
    createWorkspaceResponse,
    createWorkspaceError,
    createWorkspaceloading,
    toast,
  ]);

  const dropdwonValue = [
    { label: '0 - 10', value: '0 - 10' },
    { label: '11 - 50', value: '11 - 50' },
    { label: '51 - 100', value: '51 - 100' },
    { label: '101 - 250', value: '101 - 250' },
    { label: '251+', value: '251+' },
  ];

  const industriesOption = [
    { label: 'Information Technology', value: 'Information Technology' },
    { label: 'Healthcare', value: 'Healthcare' },
    { label: 'Finance', value: 'Finance' },
    { label: 'Education', value: 'Education' },
    { label: 'Manufacturing', value: 'Manufacturing' },
    { label: 'Retail', value: 'Retail' },
    { label: 'Transportation', value: 'Transportation' },
    { label: 'Real Estate', value: 'Real Estate' },
    { label: 'Hospitality', value: 'Hospitality' },
    { label: 'Entertainment', value: 'Entertainment' },
    { label: 'Agriculture', value: 'Agriculture' },
    { label: 'Energy', value: 'Energy' },
    { label: 'Telecommunications', value: 'Telecommunications' },
    { label: 'Media', value: 'Media' },
    { label: 'Construction', value: 'Construction' },
    { label: 'Automotive', value: 'Automotive' },
    { label: 'Aerospace', value: 'Aerospace' },
    { label: 'Biotechnology', value: 'Biotechnology' },
    { label: 'Pharmaceuticals', value: 'Pharmaceuticals' },
    { label: 'Insurance', value: 'Insurance' },
  ];

  const aboutUsDropDown = [
    { label: 'Google Search', value: 'Google Search' },
    { label: 'Mouth of word', value: 'Mouth of word' },
    { label: 'Advertisement', value: 'Advertisement' },
    { label: 'Social Media', value: 'Social Media' },
  ];

  return (
    <div className={styles['workspaceContainer']}>
      <Container>
        <Row>
          <Image src="./assets/icons/DemoSense.svg" className="logo" />
          <Col sm="5">
            <Formik
              initialValues={{
                workspaceName: '',
                teamSize: '',
                industries: '',
                aboutUs: '',
                role: 'Admin',
                planToUse: '',
                otherPlanToUse: '',
              }}
              validationSchema={DashboardSchema}
              onSubmit={(values) => {
                // Handle form submission
                const roleVal = {
                  role: values.role,
                  status: 'ACTIVE',
                };
                const newVal = {
                  name: values.workspaceName,
                  plan_to_use: values.planToUse === 'Other' ? values.otherPlanToUse : values.planToUse,
                  industry: values.industries,
                  hear_about_us: values.aboutUs,
                  people_in_team: values.teamSize,
                  using_crm: true,
                };

                dispatch(FetchAddRole(roleVal, session.access_token));
                setTimeout(() => {
                  dispatch(FetchCreateWorkSpaceReq(newVal, session.access_token));
                }, 100);
              }}
            >
              {({
                values,
                errors,
                touched,
                setFieldValue,
                setFieldTouched,
                handleChange,
                isValid,
                submitForm,
              }) => {
                // Update showOther state based on form values
                useEffect(() => {
                  setShowOther(values.planToUse === 'Other');
                }, [values.planToUse]);

                const handleNext = () => {
                  setShowNextStep(!showNextStep);
                };

                const handleCheckboxChange = (value: string) => {
                  if (value === 'Other') {
                    const isCurrentlyChecked = values.planToUse === 'Other';
                    if (isCurrentlyChecked) {
                      setShowOther(false);
                      setFieldValue('planToUse', '');
                      setFieldValue('otherPlanToUse', '');
                      setFieldTouched('otherPlanToUse', false, false);
                      setHasShownErrorOnce(false);
                    } else {
                      setFieldValue('planToUse', 'Other');
                      setShowOther(true);
                    }
                  } else {
                    const isCurrentlyChecked = values.planToUse === value;
                    if (isCurrentlyChecked) {
                      setFieldValue('planToUse', '');
                    } else {
                      setFieldValue('planToUse', value);
                      setShowOther(false);
                    }
                  }
                };

                // Check if step 1 is valid (planToUse is selected)
                const isStep1Valid = values.planToUse &&
                  (values.planToUse !== 'Other' || (values.planToUse === 'Other' && values.otherPlanToUse.trim()));

                // Check if step 2 is valid
                const isStep2Valid = values.workspaceName &&
                  values.teamSize &&
                  values.industries &&
                  values.aboutUs &&
                  !errors.workspaceName &&
                  !errors.teamSize &&
                  !errors.industries &&
                  !errors.aboutUs;

                return (
                  <Form>
                    {!showNextStep ? (
                      <Card>
                        <div
                          onClick={() => navigation(-1)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            position: 'absolute',
                            top: '16px',
                            left: '16px',
                            color: '#666'
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Back
                        </div>
                        <H4 style={{ marginTop: '20px' }}>Question 1/2</H4>
                        <div className="flex">
                          <svg
                            width="249"
                            height="6"
                            viewBox="0 0 249 6"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <rect
                              width="249"
                              height="6"
                              rx="3"
                              fill="#FF6D00"
                            />
                          </svg>
                          <svg
                            width="249"
                            height="6"
                            viewBox="0 0 249 6"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <rect
                              width="249"
                              height="6"
                              rx="3"
                              fill="#CCCBC8"
                            />
                          </svg>
                        </div>
                        <p style={{ fontSize: '16px' }}>How do you plan to use HappyDemo?</p>
                        <H5>
                          This will help to personalize your experience with
                          HappyDemo
                        </H5>
                        <ul>
                          <li>
                            <Checkbox
                              name="planToUse"
                              checked={values.planToUse === 'Product Marketing'}
                              onChange={() => handleCheckboxChange('Product Marketing')}
                            />
                            <div>
                              <p className='questions'>Product Marketing</p>
                              <H6>Embed demos on website and blogs</H6>
                            </div>
                          </li>
                          <li>
                            <Checkbox
                              name="planToUse"
                              checked={values.planToUse === 'Customer Success'}
                              onChange={() => handleCheckboxChange('Customer Success')}
                            />
                            <div>
                              <p className='questions'>Customer Success</p>
                              <H6>
                                "How-to" guides and embeds in the help center
                              </H6>
                            </div>
                          </li>
                          <li>
                            <Checkbox
                              name="planToUse"
                              checked={values.planToUse === 'Human Resources'}
                              onChange={() => handleCheckboxChange('Human Resources')}
                            />
                            <div>
                              <p className='questions'>Human Resources</p>
                              <H6>Onboard new hires</H6>
                            </div>
                          </li>

                          <li>
                            <Checkbox
                              name="planToUse"
                              checked={values.planToUse === 'Other'}
                              onChange={() => handleCheckboxChange('Other')}
                            />
                            <div style={{ width: '100%' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <p className='questions'>Other</p>
                                {showOther && (
                                  <Field
                                    name="otherPlanToUse"
                                    render={() => (
                                      <div style={{ flex: 1 }}>
                                        <TextInput
                                          type="text"
                                          placeholder="Please specify..."
                                          value={values.otherPlanToUse}
                                          onChange={(e) => {
                                            handleChange('otherPlanToUse')(e);
                                          }}
                                          onBlur={() => {
                                            setFieldTouched('otherPlanToUse', true);
                                          }}
                                          isValid={touched.otherPlanToUse && !errors.otherPlanToUse}
                                          isInvalid={!!errors.otherPlanToUse && touched.otherPlanToUse}
                                          errorMsg={
                                            (touched.otherPlanToUse && errors.otherPlanToUse) || ''
                                          }
                                          style={{ marginBottom: 0 }}
                                        />
                                      </div>
                                    )}
                                  />
                                )}
                              </div>
                            </div>
                          </li>

                        </ul>
                        {errors.planToUse && (
                          <div className="invalid-feedback d-block mb-2">
                            {errors.planToUse}
                          </div>
                        )}
                        <Button
                          variant="primary"
                          className={'w-100'}
                          disabled={!isStep1Valid}
                          onClick={handleNext}
                          style={{ backgroundColor: '#ff6d00', border: 'none' }}
                        >
                          Continue
                        </Button>
                      </Card>
                    ) : (
                      <Card>
                        <H4>Question 2/2</H4>
                        <div className="flex">
                          <svg
                            width="249"
                            height="6"
                            viewBox="0 0 249 6"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <rect
                              width="249"
                              height="6"
                              rx="3"
                              fill="#FF6D00"
                            />
                          </svg>
                          <svg
                            width="249"
                            height="6"
                            viewBox="0 0 249 6"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <rect
                              width="249"
                              height="6"
                              rx="3"
                              fill="#FF6D00"
                            />
                          </svg>
                        </div>
                        <H1 className={'text-center text-xl font-medium'}>
                          Name your Workplace?
                        </H1>
                        <H5 className={'text-center'}>
                          Your Workspace is where you and your team can find all
                          your demos.
                        </H5>
                        <Row>
                          <Col sm="12" className="mb-3">
                            <p className='questions2'>Workspace Name</p>
                            <Field
                              name="workspaceName"
                              render={() => (
                                <TextInput
                                  type="text"
                                  placeholder="workspace"
                                  value={values.workspaceName}
                                  onChange={handleChange('workspaceName')}
                                  onBlur={() => setFieldTouched('workspaceName')}

                                  isValid={touched.workspaceName && !errors.workspaceName}
                                  isInvalid={!!errors.workspaceName && touched.workspaceName}
                                  errorMsg={
                                    (touched.workspaceName && errors.workspaceName) || ''
                                  }

                                />
                              )}
                            />
                          </Col>
                          <Col sm="12" className="mb-3">
                            <p className='questions2'>Team Size</p>
                            <Field
                              name="teamSize"
                              render={() => (
                                <Select
                                  value={dropdwonValue.find(option => option.value === values.teamSize)}
                                  onChange={(newValue) => {
                                    setFieldValue('teamSize', newValue.value);
                                  }}
                                  onBlur={() => {
                                    setFieldTouched('teamSize', true);
                                  }}
                                  className={
                                    errors.teamSize && touched.teamSize
                                      ? 'is-invalid'
                                      : ''
                                  }
                                  options={dropdwonValue}
                                  placeholder="Select Team Size"
                                />
                              )}
                            />
                            {errors.teamSize && touched.teamSize && (
                              <div className="invalid-feedback d-block">
                                {errors.teamSize}
                              </div>
                            )}
                          </Col>
                          <Col sm="12" className="mb-3">
                            <p className='questions2'>What do you do?</p>
                            <Field
                              name="industries"
                              render={() => (
                                <Select
                                  value={industriesOption.find(option => option.value === values.industries)}
                                  onChange={(newValue) => {
                                    setFieldValue('industries', newValue.value);
                                  }}
                                  onBlur={() => {
                                    setFieldTouched('industries', true);
                                  }}
                                  className={
                                    errors.industries && touched.industries
                                      ? 'is-invalid'
                                      : ''
                                  }
                                  options={industriesOption}
                                  placeholder="Select Industry"
                                />
                              )}
                            />
                            {errors.industries && touched.industries && (
                              <div className="invalid-feedback d-block">
                                {errors.industries}
                              </div>
                            )}
                          </Col>
                          <Col sm="12" className="mb-3">
                            <p className='questions2'>Where did you hear about us?</p>
                            <Field
                              name="aboutUs"
                              render={() => (
                                <Select
                                  value={aboutUsDropDown.find(option => option.value === values.aboutUs)}
                                  onChange={(newValue) => {
                                    setFieldValue('aboutUs', newValue.value);
                                  }}
                                  onBlur={() => {
                                    setFieldTouched('aboutUs', true);
                                  }}
                                  className={
                                    errors.aboutUs && touched.aboutUs
                                      ? 'is-invalid'
                                      : ''
                                  }
                                  options={aboutUsDropDown}
                                  placeholder="Select Option"
                                />
                              )}
                            />
                            {errors.aboutUs && touched.aboutUs && (
                              <div className="invalid-feedback d-block">
                                {errors.aboutUs}
                              </div>
                            )}
                          </Col>
                        </Row>
                        <div className="d-flex flex-row gap-3">
                          <Button
                            variant="none"
                            className={'w-100'}
                            onClick={handleNext}
                          >
                            Back
                          </Button>
                          <Button
                            variant="primary"
                            className={'w-100'}
                            disabled={!isStep2Valid}
                            onClick={submitForm}
                            loading={createWorkspaceloading}
                            style={{ backgroundColor: '#ff6d00', border: 'none' }}
                          >
                            Continue
                          </Button>
                        </div>
                      </Card>
                    )}
                  </Form>
                );
              }}
            </Formik>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Workspace;