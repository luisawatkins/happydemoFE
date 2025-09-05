import {
  Button,
  Card,
  Col,
  Container,
  H1,
  H2,
  H4,
  H5,
  Image,
  Row,
} from '@hd/ui-components';
import styles from './onboarding.module.scss';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../auth-scree/auth-provider/supabase';
import { sendInvitationData } from '../../store/account/actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import { FetchDemoList } from '../../store/demo/actions';
import constructWithOptions from 'styled-components/dist/constructors/constructWithOptions';
import axios from 'axios';
/* eslint-disable-next-line */
export interface OnboardingProps { }

export function Onboarding(props: OnboardingProps) {
  const [invitationToken, setInvitationToken] = useState<string | null>(null);
  const [inviteeId, setInviteeId] = useState<string | null>(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showSharedDemo, setShowSharedDemo] = useState(0);
  const [showPersonalDemo, setShowPersonalDemo] = useState(0);
  const [totelViewCount, setTotelViewCount] = useState(0);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { session } = useAuth();
  const demoListResponse = useAppSelector(
    (state: any) => state.demoReducer.demoListResponse
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const InviteTeam = () => {
    navigate('/invite');
  };

  const startCapture = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  const viewDemo = () => {
    setShowDemoModal(true);
  };

  const closeDemoModal = () => {
    setShowDemoModal(false);
  };

  const CreateShowcases = () => {
    navigate('/showcases');
  };

  const handleNavigate = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  const bookdemocall = () => {
    window.open('https://calendly.com/hello-happydemo/30min', '_blank');
  };

  useEffect(() => {
    const checkAuthAndInvitation = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) {
          const inviteToken = localStorage.getItem('invitationToken');
          const inviteId = localStorage.getItem('inviteeId');
          if (inviteToken && inviteId) {
            setInvitationToken(inviteToken);
            setInviteeId(inviteId);
            try {
              const response = await sendInvitationData(
                inviteToken,
                inviteId,
                session.access_token
              );
              if (response.data.success === true) {
                localStorage.removeItem('invitationToken');
                localStorage.removeItem('inviteeId');
              }

              return response;
            } catch (error: any) {
              if (
                error.message &&
                error.message.includes('Invitation has already been accepted')
              ) {
                localStorage.removeItem('invitationToken');
                localStorage.removeItem('inviteeId');
              }
            }
          }
        }
      } catch (err) {
        console.error('Authentication error:', err);
      }
    };

    checkAuthAndInvitation();
  }, []);

  const getAccessToken = (): string => {
    if (session?.access_token) {
      return session.access_token;
    }
    return '';
  };

  useEffect(() => {
    console.log("hii")
    const accessToken = getAccessToken();
    const params = new URLSearchParams(window?.location?.search);
    const paymentId = params.get("payment_id");
    const status = params.get("status");

    if (status === "succeeded") {
      const token = localStorage.getItem("provider_token");
      axios
        .put(
          "https://apidev.happydemo.io/api/secure/payment/status",
          {
            payment_id: paymentId,
            status: status
          },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            }
          }
        )
        .then((res) => {
          console.log("Payment status API response:", res.data);
           window.location.href = "/";
        })
        .catch((err) => {
          console.error("Error updating payment status:", err);
        });
    }
  }, []);



 const didItRun = useRef(false);

useEffect(() => {
  if (
    session &&
    getUserDetailsResponse?.defaultWorkspace?.id &&
    !demoListResponse &&
    !didItRun.current
  ) {
    didItRun.current = true; 
    dispatch(
      FetchDemoList(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token
      )
    );
  }
}, [session, getUserDetailsResponse, demoListResponse, dispatch]);


  useEffect(() => {
    if (
      demoListResponse &&
      demoListResponse.demo &&
      demoListResponse.demo.demos
    ) {
      setShowPersonalDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'PERSONAL'
        ).length
      );
      setShowSharedDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'SHARED_WORKSPACE'
        ).length
      );
      setTotelViewCount(
        demoListResponse.demo.demos.reduce(
          (total: number, demo: any) => demo.total_view_count || 0,
          0
        )
      );
    }
  }, [demoListResponse]);

  return (
    <div className={styles['onboarding_container']}>
      <Container>
        <Row>
          <div className="tagline">
            <H1>Let's explore & create your first demo with HappyDemo.io</H1>

            <H5>
              Provide a seamless walkthrough of any product or process.
              HappyDemo.io enables you to create intuitive,
              <br />
              click-through demos with just a few clicks.
            </H5>
            <div className="d-flex flex-row align-items-center gap-3">
              <Button
                variant="primary"
                className={'w-auto'}
                onClick={startCapture}
              >
                Start capture
              </Button>
              <Button variant="none" className={'w-auto'} onClick={viewDemo}>
                Take a Tour
              </Button>
            </div>
            <div className="imgdiv">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="112"
                height="50"
                viewBox="0 0 112 50"
                fill="none"
                className="arrowImg"
              >
                <path
                  d="M1 43.6518C13.766 47.7557 41.3466 54.6443 54.8845 40.5737C71.8069 22.9854 60.6737 13.092 54.8845 15.9501C51.3219 17.7089 50.4312 23.8648 56.2204 29.1413C62.0097 34.4178 81.1587 35.7369 98.0811 20.3471C111.619 8.03532 110.996 1 110.996 1"
                  stroke="#FF6D00"
                  strokeDasharray="2 2"
                />
              </svg>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                className="filteImg"
              >
                <g clipPath="url(#clip0_1_82517)">
                  <path
                    d="M12.9313 14.2413L6.61096 11.4807C6.04895 11.2305 5.98088 10.9012 6.32213 10.4448C6.96361 9.58697 7.62199 9.2894 8.73158 9.39802L14.2997 9.94311C14.6961 9.98189 15.0873 10.0258 15.4594 9.98179"
                    stroke="#FF6D00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16.8676 17.0845L21.4854 22.5119C21.8625 22.9552 22.181 22.9284 22.5071 22.4957C23.1202 21.6824 23.2175 21.0043 22.8247 20.0256L20.8534 15.1142C20.5901 14.4582 20.3153 13.8235 20.6134 13.1287"
                    stroke="#FF6D00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11.9784 16.2628L13.1709 14.2529L15.9682 9.54897L15.9706 9.54481L15.9754 9.53681C16.0413 9.42549 17.0255 7.77063 17.6848 7.06805C18.495 6.20454 19.5109 6.01013 20.6296 5.86161C21.2084 5.78477 21.4977 5.74637 21.7419 5.80121C22.1291 5.88829 22.4623 6.13481 22.6557 6.47758C22.7777 6.69358 22.8218 6.97874 22.9099 7.54902C23.0803 8.65161 23.1773 9.66945 22.5665 10.6806C22.0695 11.5034 20.7388 12.9022 20.6495 12.9957L20.6431 13.0025L20.6398 13.006L16.8578 16.9813L15.2411 18.6772C14.6549 19.2921 14.3619 19.5996 14.2399 19.9896C13.9541 20.903 14.3911 22.1476 14.5339 23.0715C14.6129 23.5822 14.3072 24.6562 13.6797 24.7831C13.2922 24.8616 13.0948 24.419 12.929 24.154L11.3326 21.6021C10.9508 20.9917 10.9372 20.9817 10.2371 20.7913L7.30955 19.9955C7.00548 19.9128 6.52016 19.8501 6.48731 19.4607C6.43408 18.83 7.3913 18.2381 7.90941 18.1693C8.84692 18.0449 10.1787 18.1092 10.9855 17.5813C11.3299 17.3559 11.5461 16.9915 11.9784 16.2628Z"
                    stroke="#FF6D00"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_1_82517">
                    <rect
                      width="24"
                      height="24"
                      fill="white"
                      transform="translate(0 9.44141) rotate(-23.1663)"
                    />
                  </clipPath>
                </defs>
              </svg>
            </div>
          </div>
        </Row>

        {/* Statistics Cards */}
        <Row className="demo_features bg-white rounded-xl row border mb-4" >
          <div className='d-flex flex-row align-items-center mb-3 justify-content-between'>
            <H2 className={'text-xl font-semibold'}>Overview</H2>
            <div className="d-flex flex-row align-items-center gap-2"></div>
          </div>
          <Col sm="3" md="6" lg="3" className="mb-[10px] md:mb-0">
            <Card className="shadow-md">
              <div className="iconDiv">
                <Image src="../assets/icons/Frame (2).svg" />
              </div>
              <div className="d-flex flex-column gap-2">
                <H4>Total Created</H4>
                <H4 className="title">
                  {demoListResponse?.demo?.demos?.length || '0'}
                </H4>
              </div>
            </Card>
          </Col>
          <Col sm="3" md="6" lg="3" className="mb-[10px] md:mb-2">
            <Card className="shadow-md">
              <div className="iconDiv">
                <Image src="../assets/icons/Frame (3).svg" />
              </div>
              <div className="d-flex flex-column gap-2">
                <H4>Total Views</H4>
                <H4 className="title">{demoListResponse?.demo.total_view_count || "0"}</H4>
              </div>
            </Card>
          </Col>
          <Col sm="3">
            <Card className="shadow-md">
              <div className="iconDiv">
                <Image src="../assets/icons/Frame (5).svg" />
              </div>
              <div className="d-flex flex-column gap-2">
                <H4>
                  <a href={`./sharedworkspace`}>Shared Demos</a>
                </H4>
                <H4 className="title">
                  {demoListResponse?.demo?.category?.SHARED_WORKSPACE || '0'}
                </H4>
              </div>
            </Card>
          </Col>
          <Col sm="3">
            <Card className="shadow-md">
              <div className="iconDiv">
                <Image src="../assets/icons/Frame (4).svg" />
              </div>
              <div className="d-flex flex-column gap-2">
                <H4>
                  <a href={`./personalworkspace`}>Personal Demos</a>
                </H4>
                <H4 className="title">
                  {demoListResponse?.demo?.category?.PERSONAL || '0'}
                  {/* {console.log('demoListResponse', demoListResponse)} */}
                </H4>
              </div>
            </Card>
          </Col>
        </Row>

        <Row className="Explore mt-">
          <div className="d-flex flex-row align-items-center mb-3 justify-content-between">
            <H2 className={'text-xl font-semibold'}>Explore</H2>
            <div className="d-flex flex-row align-items-center gap-2"></div>
          </div>
          <Col sm="3">
            <Card
              onClick={bookdemocall}
              className="bg-white rounded-xl shadow-md transform transition-transform duration-300 hover:scale-105 hover:animate-in hover:zoom-in"
            >
              <H4 className="me-2">Book a Demo Call</H4>
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M3.77762 11.9424C2.8296 10.2893 2.37185 8.93948 2.09584 7.57121C1.68762 5.54758 2.62181 3.57081 4.16938 2.30947C4.82345 1.77638 5.57323 1.95852 5.96 2.6524L6.83318 4.21891C7.52529 5.46057 7.87134 6.08139 7.8027 6.73959C7.73407 7.39779 7.26737 7.93386 6.33397 9.00601L3.77762 11.9424ZM3.77762 11.9424C5.69651 15.2883 8.70784 18.3013 12.0576 20.2224M12.0576 20.2224C13.7107 21.1704 15.0605 21.6282 16.4288 21.9042C18.4524 22.3124 20.4292 21.3782 21.6905 19.8306C22.2236 19.1766 22.0415 18.4268 21.3476 18.04L19.7811 17.1668C18.5394 16.4747 17.9186 16.1287 17.2604 16.1973C16.6022 16.2659 16.0661 16.7326 14.994 17.666L12.0576 20.2224Z"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Card>
          </Col>
          <Col sm="3">
            <Card
              onClick={handleNavigate}
              className="bg-white rounded-xl shadow-md transform transition-transform duration-300 hover:scale-105 hover:animate-in hover:zoom-in"
            >
              <H4 className="me-2">Add Extension</H4>
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                  fill="none"
                >
                  <path
                    d="M16.0339 30.2043C23.8515 30.2043 30.1889 23.8691 30.1889 16.0543C30.1889 8.23947 23.8515 1.9043 16.0339 1.9043C8.21631 1.9043 1.87891 8.23947 1.87891 16.0543C1.87891 23.8691 8.21631 30.2043 16.0339 30.2043Z"
                    fill="#4285F4"
                  />
                  <path
                    d="M21.5 16C21.5 19.0376 19.0376 21.5 16 21.5C12.9624 21.5 10.5 19.0376 10.5 16C10.5 12.9624 12.9624 10.5 16 10.5C19.0376 10.5 21.5 12.9624 21.5 16Z"
                    stroke="white"
                  />
                  <path
                    d="M28.9024 9.62455C25.3599 2.49955 16.7099 -0.407948 9.58176 3.1333C7.35953 4.23732 5.46008 5.89652 4.06738 7.95018L9.85801 17.9839C9.55768 17.0277 9.48495 16.0146 9.64563 15.0252C9.8063 14.0359 10.1959 13.0979 10.7834 12.2858C11.3709 11.4738 12.1401 10.8103 13.0295 10.3483C13.9189 9.88622 14.904 9.63839 15.9061 9.62455"
                    fill="#E34441"
                  />
                  <path
                    d="M4.06744 7.95117C-0.364434 14.563 1.40182 23.5099 8.01369 27.938C10.0587 29.3094 12.4208 30.1342 14.8749 30.3337L20.9231 20.043C20.1915 20.9281 19.2365 21.6013 18.1571 21.9929C17.0777 22.3846 15.9132 22.4804 14.7843 22.2704C13.6554 22.0605 12.6032 21.5524 11.7368 20.7989C10.8704 20.0453 10.2213 19.0738 9.85682 17.9849"
                    fill="#4FB552"
                  />
                  <path
                    d="M14.875 30.3331C22.8125 30.9331 29.7325 24.9875 30.3325 17.0531C30.5262 14.4939 30.0325 11.9294 28.9025 9.625H15.9062C17.1122 9.6301 18.2924 9.97416 19.3121 10.6179C20.3318 11.2616 21.15 12.1791 21.6733 13.2656C22.1966 14.3521 22.4038 15.5638 22.2714 16.7624C22.139 17.9611 21.6722 19.0983 20.9244 20.0444"
                    fill="#F9D045"
                  />
                </svg>
              </span>
            </Card>
          </Col>
          <Col sm="3">
            <Card
              onClick={CreateShowcases}
              className="bg-white rounded-xl shadow-md transform transition-transform duration-300 hover:scale-105 hover:animate-in hover:zoom-in"
            >
              <H4 className="me-2">Create Showcases</H4>
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M8.64298 3.14559L6.93816 3.93362C4.31272 5.14719 3 5.75397 3 6.75C3 7.74603 4.31272 8.35281 6.93817 9.56638L8.64298 10.3544C10.2952 11.1181 11.1214 11.5 12 11.5C12.8786 11.5 13.7048 11.1181 15.357 10.3544L17.0618 9.56638C19.6873 8.35281 21 7.74603 21 6.75C21 5.75397 19.6873 5.14719 17.0618 3.93362L15.357 3.14559C13.7048 2.38186 12.8786 2 12 2C11.1214 2 10.2952 2.38186 8.64298 3.14559Z"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20.788 11.0977C20.9293 11.2964 21 11.5036 21 11.7314C21 12.7132 19.6873 13.3114 17.0618 14.5077L15.357 15.2845C13.7048 16.0373 12.8786 16.4138 12 16.4138C11.1214 16.4138 10.2952 16.0373 8.64298 15.2845L6.93817 14.5077C4.31272 13.3114 3 12.7132 3 11.7314C3 11.5036 3.07067 11.2964 3.212 11.0977"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20.3767 16.2656C20.7922 16.5966 21 16.9265 21 17.3171C21 18.299 19.6873 18.8971 17.0618 20.0934L15.357 20.8702C13.7048 21.6231 12.8786 21.9995 12 21.9995C11.1214 21.9995 10.2952 21.6231 8.64298 20.8702L6.93817 20.0934C4.31272 18.8971 3 18.299 3 17.3171C3 16.9265 3.20778 16.5966 3.62334 16.2656"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Card>
          </Col>
          <Col sm="3">
            <Card
              onClick={InviteTeam}
              className="bg-white rounded-xl shadow-md transform transition-transform duration-300 hover:scale-105 hover:animate-in hover:zoom-in"
            >
              <H4 className="me-2">Invite Team</H4>
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M20.774 18C21.5233 18 22.1193 17.5285 22.6545 16.8691C23.7499 15.5194 21.9513 14.4408 21.2654 13.9126C20.568 13.3756 19.7894 13.0714 19 13M18 11C19.3807 11 20.5 9.88071 20.5 8.5C20.5 7.11929 19.3807 6 18 6"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3.22596 18C2.47666 18 1.88067 17.5285 1.34555 16.8691C0.250087 15.5194 2.04867 14.4408 2.73465 13.9126C3.43197 13.3756 4.21058 13.0714 5 13M5.5 11C4.11929 11 3 9.88071 3 8.5C3 7.11929 4.11929 6 5.5 6"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8.0838 15.1112C7.06203 15.743 4.38299 17.0331 6.0147 18.6474C6.81178 19.436 7.69952 20 8.81563 20H15.1844C16.3005 20 17.1882 19.436 17.9853 18.6474C19.617 17.0331 16.938 15.743 15.9162 15.1112C13.5201 13.6296 10.4799 13.6296 8.0838 15.1112Z"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M15.5 7.5C15.5 9.433 13.933 11 12 11C10.067 11 8.5 9.433 8.5 7.5C8.5 5.567 10.067 4 12 4C13.933 4 15.5 5.567 15.5 7.5Z"
                    stroke="#FF6D00"
                    strokeWidth="1.5"
                  />
                </svg>
              </span>
            </Card>
          </Col>
        </Row>

        <Row className="features border">
          <div className="d-flex flex-row align-items-center mb-3 justify-content-between">
            <H2 className={'text-xl font-semibold'}>New features</H2>
            <div className="d-flex flex-row align-items-center gap-2"></div>
          </div>

          <Col sm="12">
            <Card className="p-0" style={{ borderColor: '#fff' }}>
              <H4 className="mb-3">AI-Powered Features</H4>
              <ul className="list-none d-flex flex-wrap justify-content-between gap-3 p-0 m-0">
                <li className="flex items-start gap-3 flex-1 min-w-[180px] max-w-full text-left">
                  <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                  <div>
                    <strong>Enhance with AI Voiceover</strong>
                  </div>
                </li>
                <li className="flex items-start gap-3 flex-1 min-w-[180px] max-w-full text-left">
                  <span className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2"></span>
                  <div>
                    <strong>Make a Hotspot</strong>
                  </div>
                </li>
                <li className="flex items-start gap-3 flex-1 min-w-[180px] max-w-full text-left">
                  <span className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full mt-2"></span>
                  <div>
                    <strong>Blur and Text</strong>
                  </div>
                </li>
                <li className="flex items-start gap-3 flex-1 min-w-[180px] max-w-full text-left">
                  <span className="flex-shrink-0 w-2 h-2 bg-orange-500 rounded-full mt-2"></span>
                  <div>
                    <strong>Showcase Creation</strong>
                  </div>
                </li>
              </ul>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Demo Modal */}
      {showDemoModal && (
        <div className={styles['modal-overlay']} onClick={closeDemoModal}>
          <div
            className={styles['modal-content']}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles['modal-header']}>
              <H4>Lets explore & create your first demo with HappyDemo.io</H4>
              <button
                className={styles['close-button']}
                onClick={closeDemoModal}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className={styles['modal-body']}>
              <div
                style={{
                  position: 'relative',
                  paddingBottom: 'calc(56.25% + 42px)', // Adjusted for modal
                  height: 0,
                  width: '100%',
                }}
              >
                <iframe
                  src="https://dev.happydemo.io/demo/shared-demo/c55e0e40-2dcf-46bc-a8cf-56ea3ddb686c"
                  title="Freepik Demo(Copy)"
                  allow="clipboard-write"
                  frameBorder="0"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Onboarding;
