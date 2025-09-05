import styles from './top-header.module.scss';
import { Button, Dropdown } from 'react-bootstrap';
import Image from '../image/image';
import TextInput from '../text-input/text-input';
import Col from '../col/col';
import React, { useEffect, useState } from 'react';

import H3 from '../h3/h3';
import H4 from '../h4/h4';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
/* eslint-disable-next-line */
export interface TopHeaderProps {
  urls?: {
    mainUrl?: any;
    subUrl?: any;
    childUrl?: any;
  };
  userDetails?: any;
  toogleSidebar?: any;
  logout?: any;
}

export function TopHeader(props: TopHeaderProps) {
  const [imageError, setImageError] = useState(false);

  const getInitials = () => {
    if (props.userDetails?.full_name) {
      return props.userDetails.full_name
        .split(' ')
        .map((word: string) => word.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }
    return 'US';
  };

  const getDaysLeft = (endDate: string) => {
    if (!endDate) return null;

    const start = new Date();
    const end = new Date(endDate);

    // Calculate days difference and add 1 to include current day
    const diffMs = end.getTime() - start.getTime();
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    return Math.max(0, daysLeft);
  };

  const [opensidebar, setOpenSidebar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const { id } = useParams();
  const location = useLocation();
  const [showHead, setShowHead] = useState({
    backArrow: '',
    img: '',
    text: '',
  });

  // Update avatar URL when userDetails change
  useEffect(() => {
    if (props.userDetails?.avatar_url) {
      setAvatarUrl(props.userDetails.avatar_url);
    } else {
      setAvatarUrl(null);
    }
  }, [props.userDetails]);

  useEffect(() => {
    switch (location.pathname) {
      case '/demo':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Frame (10).svg',
          text: 'All Demos',
        });
      case '/sharedworkspace':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Frame (12).svg',
          text: 'Shared Workspace',
        });
      case '/personalworkspace':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Frame (12).svg',
          text: 'Personal Workspace',
        });
      case `/personalworkspace/folder-details/${id}`:
        return setShowHead({
          backArrow: '../assets/icons/fluent_ios-arrow-24-filled.svg',
          img: '../assets/icons/Frame (13).svg',
          text: 'Product Marketing',
        });
      case `/sharedworkspace/folder-details/${id}`:
        return setShowHead({
          backArrow: '../assets/icons/fluent_ios-arrow-24-filled.svg',
          img: '../assets/icons/Frame (13).svg',
          text: 'Product Marketing',
        });
      case '/analytics':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Group 409.svg',
          text: 'Analytics',
        });
      case '/settings':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Group 403.svg',
          text: 'Account settings',
        });
      case '/customization':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Group 400.svg',
          text: 'Customization',
        });
      case '/showcases':
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Group 401 (1).svg',
          text: 'Showcases',
        });
      default:
        return setShowHead({
          backArrow: '',
          img: '../assets/icons/Frame (11).svg',
          text: handleWelcomeUser(),
        });
    }
  }, [location]);

  function handleWelcomeUser() {
    if (props.userDetails?.full_name) {
      return `Welcome, ${props.userDetails?.full_name}!`;
    } else {
      return 'Welcome User!';
    }
  }

  const navigate = useNavigate();

  function navigateToBillingScreen() {
    navigate('/billing');
  }

  const handleNavigate = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  const [isOpen, setIsOpen] = useState(false);

  return (
    <header
      className={`${styles['header']} position-sticky bg-white w-auto border-b z-1`}
    >
      <div className="container-fluid p-0 m-0">
        <div className="row w-100 p-0 m-0">
          <div className="nav_wrap w-100 m-0 p-0">
            <Col
              sm="4"
              md="4"
              lg="4"
              className="d-flex flex-row align-items-center gap-2 !hidden min-[991px]:!flex"
            >
              {showHead.backArrow ? <Image src={showHead.backArrow} /> : ''}
              {showHead.img ? <Image src={showHead.img} /> : ''}
              <H3>{showHead.text ? showHead.text : ''}</H3>
            </Col>
            <Col
              sm="12"
              md="12"
              lg="8"
              xs="12"
              className="name flex justify-content-end gap-2"
            >
              <p className="text-[#ff6f00] text-[16px] !hidden min-[576px]:!flex">
                {(() => {
                  const plan = props.userDetails?.plan?.toUpperCase() || 'FREE';
                  const planLabelMap: Record<string, string> = {
                    FREE: 'Free-Plan',
                    BASIC: 'Basic-Plan',
                    PROFESSIONAL: 'Pro-Plan',
                  };
                  return planLabelMap[plan] || 'Free-plan';
                })()}
              </p>
              <span className="badge badge-denger  bg-[#FCD7D2] text-[#ff6d00] rounded-[50px] ps-2 pe-2 p-1 !hidden min-[576px]:!flex">
                {(() => {
                  const daysLeft = getDaysLeft(
                    props.userDetails?.plan_end_date
                  );
                  return daysLeft !== null
                    ? `${daysLeft} days left`
                    : 'Unlimited';
                })()}
              </span>
              <Button
                className="bg-[#fff] text-black border-[#ff6f00] text-[14px] flex flex-row items-center gap-2 
                hover:bg-[#ff6f00] hover:border-[#ff6f00] hover:!text-white !hidden min-[576px]:!flex"
                onClick={navigateToBillingScreen}
              >
                Upgrade
              </Button>
              <Button
                style={{
                  backgroundColor: '#ff6f00',
                  color: 'white',
                  border: '1px solid #ff6f00',
                  fontSize: '14px',
                }}
                className={
                  'd-flex flex-row gap-2 align-items-center whitespace-nowrap  !hidden min-[576px]:!flex'
                }
                onClick={() => {
                  if (props.toogleSidebar) {
                    props.toogleSidebar();
                  }
                  setOpenSidebar(!opensidebar);
                }}
              >
                Create from extension
              </Button>

              {/* <Dropdown>
                <Dropdown.Toggle
                  variant="success"
                  id="dropdown-basic"
                  className="CreateDemo"
                >
                  Create Demo
                </Dropdown.Toggle>
                <Dropdown.Menu className="exitionDropdeown">
                  <Dropdown.Item
                    onClick={() => {
                      if (props.toogleSidebar) {
                        props.toogleSidebar();
                      }
                      setOpenSidebar(!opensidebar);
                    }}
                  >
                    <Image src="./assets/icons/mirroring-screen.svg" /> Create
                    from extension
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown> */}

              <Dropdown onToggle={(isOpen) => setIsOpen(isOpen)}>
                <Dropdown.Toggle
                  variant="success"
                  id="dropdown-basic"
                  className="mt-0 p-0 bg-transparent h-[40px]"
                >
                  <div>
                    <div className="d-flex h-[40px] align-items-center border-1 border-gray-200 p-1 pe-3 rounded-[40px]">
                      <div className="w-[30px] h-[30px] position-relative">
                        {avatarUrl && !imageError ? (
                          <img
                            src={avatarUrl}
                            alt="Profile"
                            className="profile-image object-contain p-1 rounded-full object-cover border-2 border-gray-200 w-100 h-100"
                            onError={() => setImageError(true)}
                          />
                        ) : (
                          <H4 className="uppercase min-w-[30px] h-[30px] flex items-center justify-center m-0 p-0 d-flex bg-[#e5e7eb] !text-black rounded-full text-[12px]">
                            {getInitials()}
                          </H4>
                        )}
                      </div>
                      <H3 className="ml-2 text-dark text-xs max-w-[100px] overflow-hidden whitespace-nowrap text-ellipsis">
                        {props.userDetails?.full_name}
                      </H3>
                      <span className="ms-2 text-gray-400">
                        {isOpen ? (
                          <FaChevronUp size={12} />
                        ) : (
                          <FaChevronDown size={12} />
                        )}
                      </span>
                    </div>
                  </div>
                </Dropdown.Toggle>
                <Dropdown.Menu className="profileDropdown">
                  <Dropdown.Item href="/settings">Profile</Dropdown.Item>
                  <Dropdown.Item onClick={handleNavigate}>
                    Install Chrome Extension
                  </Dropdown.Item>
                  <Dropdown.Item
                    href="#"
                    className="SignOut"
                    onClick={props.logout}
                  >
                    Sign Out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Col>
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopHeader;

function useAppSelector(arg0: (state: any) => any) {
  throw new Error('Function not implemented.');
}
