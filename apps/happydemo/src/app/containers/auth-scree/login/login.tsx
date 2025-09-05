import {
  Button,
  Card,
  CheckMail,
  Col,
  Container,
  Div,
  H1,
  H3,
  H4,
  H6,
  Image,
  Nav,
  Row,
  TextInput,
} from '@hd/ui-components';
import styles from './login.module.scss';
import { useState, useEffect } from 'react';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import { supabase } from '../auth-provider/supabase';
import { Alert } from 'react-bootstrap';
import confetti from 'canvas-confetti';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { Background } from '@xyflow/react';
import { colors } from 'react-select/dist/declarations/src/theme';
import { FieldProps } from 'formik';
export interface LoginProps {}
export function Login(props: LoginProps) {
  const [key, setKey] = useState('login');
  const [errorlogin, setErrorLogin] = useState<any>('');
  const [error, setError] = useState<any>('');
  const [email, setEmail] = useState<any>();
  const [showEmail, setShowEmail] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [isInvitation, setIsInvitation] = useState(false);
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [invitationToken, setInvitationToken] = useState<string | null>(null);
  const [inviteeId, setInviteeId] = useState<string | null>(null);

  useEffect(() => {
    const pathParts = location.pathname.split('/');
    const invitationIdFromPath = pathParts[2];  // /invitation/:invitationId/:verificationId
    const verificationIdFromPath = pathParts[3];

    const pendingInvitationId = localStorage.getItem('pendingInvitationId');
    const pendingVerificationId = localStorage.getItem('pendingVerificationId');

    console.log('Login - Checking stored invitation:', { 
      pendingInvitationId, 
      pendingVerificationId,
      hasInvitationId: !!pendingInvitationId,
      hasVerificationId: !!pendingVerificationId,
      storedValues: Object.entries(localStorage)
    });

    if (pendingInvitationId && pendingVerificationId) {
      console.log('Login - Found stored invitation, setting up invitation flow');
      setInvitationToken(pendingInvitationId);
      setInviteeId(pendingVerificationId);
      setIsInvitation(true);
      setKey('login');
    } else {
      const searchParams = new URLSearchParams(location.search);
      const token = searchParams.get('token') || invitationIdFromPath || params['invitationId'];
      const id = searchParams.get('id') || verificationIdFromPath || params['verificationId'];

      console.log('Login - Checking URL parameters:', { 
        token, 
        id,
        searchParams: Object.fromEntries(searchParams.entries()),
        routeParams: params,
        pathname: location.pathname,
        pathParts,
        invitationIdFromPath,
        verificationIdFromPath
      });

      if (token && id) {
        console.log('Login - Found URL parameters, setting up invitation flow');
        setInvitationToken(token);
        setInviteeId(id);
        setIsInvitation(true);
        setKey('login');
        
        localStorage.setItem('pendingInvitationId', token);
        localStorage.setItem('pendingVerificationId', id);
        localStorage.setItem('hasStoredInvitation', 'true');
      }
    }
  }, [location.pathname]);

  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };

  const notify = () => toast('Resend link sent to your email');
  const emailRegex = /^[a-zA-Z][a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const maxDotsAllowed = 5;

  const countDots = (value: string) => (value.match(/\./g) || []).length;

  const signupSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Invalid email format')
      .matches(
        emailRegex,
        'Email must start with a letter and be a valid format'
      )
      .test('no-plus-sign', 'Email cannot contain the "+" character', (value) =>
        value ? !value.includes('+') : true
      )
      .test(
        'max-dot-count',
        `Email cannot contain more than ${maxDotsAllowed} dots`,
        (value) => (value ? countDots(value) <= maxDotsAllowed : true)
      ),
  });

  const loginSchema = Yup.object().shape({
    lEmail: Yup.string()
      .required('Email is required')
      .email('Invalid email format')
      .matches(
        emailRegex,
        'Email must start with a letter and be a valid format'
      )
      .test('no-plus-sign', 'Email cannot contain the "+" character', (value) =>
        value ? !value.includes('+') : true
      )
      .test(
        'max-dot-count',
        `Email cannot contain more than ${maxDotsAllowed} dots`,
        (value) => (value ? countDots(value) <= maxDotsAllowed : true)
      ),
  });
  const handleClick = () => {
    const end = Date.now() + 3 * 1000;
    const colors = ['#a786ff', '#fd8bbc', '#eca184', '#f8deb1'];

    const frame = () => {
      if (Date.now() > end) return;

      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        startVelocity: 60,
        origin: { x: 0, y: 1 },
        colors: colors,
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        startVelocity: 60,
        origin: { x: 1, y: 1 },
        colors: colors,
      });

      requestAnimationFrame(frame);
    };

    frame();
  };
  const [loginClicked, setLoginClicked] = useState(false);
  const handleSignIn = async (values: { lEmail: string }) => {
    const { lEmail } = values;
    setLoginClicked(true);
    // Added extra validation check before API call
    if (lEmail.includes('+')) {
      setErrorLogin('Email cannot contain the "+" character');
      return;
    }

    try {
      setEmail(lEmail);
      setButtonLoading(true);

      if (isInvitation && invitationToken && inviteeId) {
        console.log('Regular Login - Storing invitation parameters:', { invitationToken, inviteeId });
        localStorage.setItem('pendingInvitationId', invitationToken);
        localStorage.setItem('pendingVerificationId', inviteeId);
        localStorage.setItem('hasStoredInvitation', 'true');
        console.log('Regular Login - Stored in localStorage:', {
          pendingInvitationId: localStorage.getItem('pendingInvitationId'),
          pendingVerificationId: localStorage.getItem('pendingVerificationId'),
          hasStoredInvitation: localStorage.getItem('hasStoredInvitation')
        });
      }

      const { data, error } = await supabase.auth.signInWithOtp({
        email: lEmail,
      });
      if (error) {
        setErrorLogin(error.message);
        setButtonLoading(false);
      } else {
        setShowEmail(true);
        setButtonLoading(false);
        handleClick();
      }
    } catch (error: any) {
      setErrorLogin(error.message);
      setButtonLoading(false);
    }
  };

  const handleSignUp = async (values: { email: string }) => {
    const { email } = values;

    // Added extra validation check before API call
    if (email.includes('+')) {
      setError('Email cannot contain the "+" character');
      return;
    }

    try {
      setEmail(email);
      setButtonLoading(true);

      if (isInvitation && invitationToken && inviteeId) {
        console.log('Signup - Storing invitation parameters:', { invitationToken, inviteeId });
        localStorage.setItem('pendingInvitationId', invitationToken);
        localStorage.setItem('pendingVerificationId', inviteeId);
        localStorage.setItem('hasStoredInvitation', 'true');
        console.log('Signup - Stored in localStorage:', {
          pendingInvitationId: localStorage.getItem('pendingInvitationId'),
          pendingVerificationId: localStorage.getItem('pendingVerificationId'),
          hasStoredInvitation: localStorage.getItem('hasStoredInvitation')
        });
      }

      const { data, error } = await supabase.auth.signInWithOtp({
        email,
      });
      if (error) {
        setError(error.message);
        setButtonLoading(false);
      } else {
        setShowEmail(true);
        setButtonLoading(false);
        handleClick();
      }
    } catch (error: any) {
      setError(error.message);
      setButtonLoading(false);
    }
  };

  const handleResndSignIn = async () => {
    try {
      // Added validation here too
      if (email.includes('+')) {
        setErrorLogin('Email cannot contain the "+" character');
        return;
      }

      setEmail(email);
      setButtonLoading(true);
      const { data, error } = await supabase.auth.signInWithOtp({
        email: email,
      });
      if (error) {
        setErrorLogin(error.message);
        setButtonLoading(false);
      } else {
        setShowEmail(true);
        setButtonLoading(false);
        handleClick();
      }
    } catch (error: any) {
      setErrorLogin(error.message);
      setButtonLoading(false);
    }
  };

  const handleGoogleLoginSuccess = async (
    provider: 'google' | 'linkedin_oidc'
  ) => {
    try {
      if (isInvitation && invitationToken && inviteeId) {
        console.log('OAuth Login - Storing invitation parameters:', { invitationToken, inviteeId });
        localStorage.setItem('pendingInvitationId', invitationToken);
        localStorage.setItem('pendingVerificationId', inviteeId);
        localStorage.setItem('hasStoredInvitation', 'true'); 
        console.log('OAuth Login - Stored in localStorage:', {
          pendingInvitationId: localStorage.getItem('pendingInvitationId'),
          pendingVerificationId: localStorage.getItem('pendingVerificationId'),
          hasStoredInvitation: localStorage.getItem('hasStoredInvitation')
        });
      }
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: '/',
        },
      });

      if (error) {
        setErrorLogin(error.message);
      } else {
        console.log('Signed in successfully with OAuth:', data);
      }
    } catch (error: any) {
      setErrorLogin(error.message);
    }
  };

  // Custom validation function for email inputs
  const validateEmail = (email: string, setError: (error: string) => void) => {
    if (email.includes('+')) {
      setError('Email cannot contain the "+" character');
      return false;
    }
    return true;
  };

  return showEmail ? (
    <>
      <CheckMail
        onClick={() => setShowEmail(false)}
        user={email}
        handleResndSignIn={handleResndSignIn}
        notify={notify}
      />
      <ToastContainer />
    </>
  ) : (
    <div className={styles['loginContainer']}>
      <Container>
        <Row>
          <Image src="./assets/icons/DemoSense.svg" className="logo" />
          <Col sm="4">
            <Card>
              <Nav activeKey={key} onSelect={handleNavSelect}>
                <Nav.Item>
                  <Nav.Link eventKey="signup">
                    <span>Sign Up</span>
                  </Nav.Link>
                  <Nav.Link eventKey="login">
                    <span>Log In</span>
                  </Nav.Link>
                </Nav.Item>
              </Nav>
              <Div className="CardBody">
                {isInvitation && (
                  <Alert variant="info" className="mb-3">
                    You've been invited to join a workspace. Please log in or
                    create an account to accept.
                  </Alert>
                )}

                {key === 'login' && (
                  <Formik
                    initialValues={{
                      lEmail: '',
                    }}
                    validationSchema={loginSchema}
                    onSubmit={(values) => {
                      handleSignIn(values);
                    }}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleBlur,
                      setFieldValue,
                      setFieldTouched,
                      handleChange,
                      setFieldError,
                    }) => {
                      // Custom onChange handler for login email
                      const handleEmailChange = (
                        e: React.ChangeEvent<HTMLInputElement>
                      ) => {
                        const value = e.target.value;
                        if (value.includes('+')) {
                          setFieldError(
                            'lEmail',
                            'Email cannot contain the "+" character'
                          );
                        }
                        handleChange('lEmail')(e);
                      };

                      function validateField(arg0: string) {
                        throw new Error('Function not implemented.');
                      }

                      return (
                        <Form>
                          <Div>
                            <H1>Log in to Happydemo.io</H1>
                            <Div className="flex mt-4">
                              <Button
                                variant="success"
                                onClick={() =>
                                  handleGoogleLoginSuccess('google')
                                }
                              >
                                <Image src="./assets/icons/googleIcon.svg" />{' '}
                                Google
                              </Button>
                              <Button
                                variant="success"
                                onClick={() =>
                                  handleGoogleLoginSuccess('linkedin_oidc')
                                }
                              >
                                <Image src="./assets/icons/linkden.svg" />{' '}
                                LinkedIn
                              </Button>
                            </Div>
                            <H6> Or Continue With </H6>
                            <Row>
                              {errorlogin && errorlogin.length > 0 && (
                                <Col sm="12">
                                  <Alert
                                    variant="danger"
                                    className="text-center"
                                  >
                                    {errorlogin}
                                  </Alert>
                                </Col>
                              )}
                              <Col sm="12" className="mb-3">
                                <Field name="lEmail">
                                  {({ field, form, meta }: FieldProps) => (
                                    <TextInput
                                      {...field}
                                      type="text"
                                      placeholder="johndeo@email.com"
                                      label="Email"
                                      isValid={meta.touched && !meta.error}
                                      isInvalid={!!meta.error}
                                      // errorMsg={
                                      //   (meta.touched && meta.error) || ''
                                      // }
                                      errorMsg={loginClicked && meta.touched && meta.error ? meta.error : ''}
                                      onChange={(e) => {
                                        field.onChange(e); // update the value
                                        form.setFieldTouched(
                                          'lEmail',
                                          true,
                                          true
                                        ); // mark as touched
                                        form.validateField('lEmail'); // validate immediately
                                      }}
                                    />
                                  )}
                                </Field>
                              </Col>
                            </Row>
                            <Button
                              style={{
                                backgroundColor:
                                  touched.lEmail &&
                                  !errors.lEmail &&
                                  !values.lEmail.includes('+')
                                    ? '#f59622'
                                    : '#ff6d00',
                                borderColor:
                                  touched.lEmail &&
                                  !errors.lEmail &&
                                  !values.lEmail.includes('+')
                                    ? '#f59622'
                                    : '#ff6d00',
                              }}
                              width="100%"
                              className={'w-100 mt-3'}
                              disabled={
                                !touched.lEmail ||
                                !!errors.lEmail ||
                                values.lEmail.includes('+')
                              }
                              type="submit"
                              loading={buttonLoading}
                            >
                              {isInvitation
                                ? 'Log In & Accept Invitation'
                                : 'Log In'}
                            </Button>
                          </Div>
                        </Form>
                      );
                    }}
                  </Formik>
                )}
                {key === 'signup' && (
                  <Formik
                    initialValues={{
                      email: '',
                    }}
                    validationSchema={signupSchema}
                    onSubmit={(values) => {
                      handleSignUp(values);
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
                      setFieldError,
                    }) => {
                      // Custom onChange handler for signup email
                      const handleEmailChange = (
                        e: React.ChangeEvent<HTMLInputElement>
                      ) => {
                        const value = e.target.value;
                        if (value.includes('+')) {
                          setFieldError(
                            'email',
                            'Email cannot contain the "+" character'
                          );
                        }
                        handleChange('email')(e);
                      };

                      return (
                        <Form>
                          <Div>
                            <H1>Create an account</H1>
                            <Div className="flex">
                              <Button
                                variant="success"
                                onClick={() =>
                                  handleGoogleLoginSuccess('google')
                                }
                              >
                                <Image src="./assets/icons/googleIcon.svg" />{' '}
                                Google
                              </Button>
                              <Button
                                variant="success"
                                onClick={() =>
                                  handleGoogleLoginSuccess('linkedin_oidc')
                                }
                              >
                                <Image src="./assets/icons/linkden.svg" />{' '}
                                LinkedIn
                              </Button>
                            </Div>
                            <H6> Or Continue With </H6>
                            <Row>
                              {error && error.length > 0 && (
                                <Col sm="12">
                                  <Alert
                                    variant="danger"
                                    className="text-center"
                                  >
                                    {error}
                                  </Alert>
                                </Col>
                              )}
                              <Col sm="12" className="mb-3">
                                <Field
                                  name="email"
                                  render={() => (
                                    <TextInput
                                      type="text"
                                      placeholder=""
                                      label="Email"
                                      value={values.email}
                                      onChange={handleEmailChange}
                                      onBlur={() => setFieldTouched('email')}
                                      isValid={touched.email && !errors.email}
                                      isInvalid={!!errors.email}
                                      errorMsg={
                                        (touched.email && errors.email) || ''
                                      }
                                    />
                                  )}
                                />
                              </Col>
                            </Row>
                            {/* <Button style={{backgroundColor: '#f5b587' , borderColor: '#f5b587'}}
                              width="100%"
                              className="mt-3 w-100"
                              disabled={!touched.email || !!errors.email || values.email.includes('+')}
                              type="submit"
                              loading={buttonLoading}
                            >
                              {isInvitation ? 'Create Account & Accept Invitation' : 'Create account'}
                            </Button> */}
                            <Button
                              style={{
                                backgroundColor:
                                  touched.email &&
                                  !errors.email &&
                                  !values.email.includes('+')
                                    ? '#f59622'
                                    : '#ff6d00',
                                borderColor:
                                  touched.email &&
                                  !errors.email &&
                                  !values.email.includes('+')
                                    ? '#f59622'
                                    : '#ff6d00',
                              }}
                              width="100%"
                              className="mt-3 w-100"
                              disabled={
                                !touched.email ||
                                !!errors.email ||
                                values.email.includes('+')
                              }
                              type="submit"
                              loading={buttonLoading}
                            >
                              {isInvitation
                                ? 'Create Account & Accept Invitation'
                                : 'Sign Up'}
                            </Button>
                          </Div>
                        </Form>
                      );
                    }}
                  </Formik>
                )}
              </Div>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Login;
