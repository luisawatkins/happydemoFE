import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import styles from './sidebar.module.scss';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import './sidebar.module.scss';
import Image from '../image/image';
import P from '../p/p';
import Button from '../button/button';
import H4 from '../h4/h4';
import * as Yup from 'yup';
import { Col, Row } from 'react-bootstrap';
import { TfiLayoutMediaCenterAlt } from 'react-icons/tfi';

export interface SidebarProps {
  totalDemosAllowed: any;
  progress: any;
  logo: any;
  toogleSidebar?: any;
  workspaceDetails?: any;
  userProfile?: any;
  workSpaceName?: any;
  totalDemos?: number;
  subscriptionStatus?: {
    hasActiveSubscription: boolean;
    isExpired: boolean;
  };
  userDetails?: {
    accountId: string;
    fullname: string;
    userName: string;
    userUrn: string;
  };
  items: Array<{
    title: string;
    icon: string;
    url?: string;
    children?: Array<{
      title: string;
      icon: string;
      url: string;
      show: boolean;
      restricted?: boolean; // Keep for backward compatibility but not used
    }>;
  }>;
}

export function Sidebar(props: SidebarProps) {
  const location = useLocation();
  const [opensidebar, setOpenSidebar] = useState(false);
  const [menuSidebar, setMenuSidebar] = useState(() => {
    const saved = localStorage.getItem('sidebarDemoMenuOpen');
    return saved === 'true';
  });
  const pathComponents = location.pathname.split('/');
  const path = pathComponents[1];
  const navigate = useNavigate();
  const [progress, setPrgress] = useState<any | any>(null);

  // Helper function to calculate progress percentage
  const calculateProgressPercentage = () => {
    const total = props.totalDemosAllowed || 0;
    const current = props.totalDemos || 0;

    if (total <= 0) return 0;
    if (current >= total) return 100;

    return Math.round((current / total) * 100);
  };

  // Helper function to calculate remaining demos
  const calculateRemainingDemos = () => {
    const total = props.totalDemosAllowed || 0;
    const current = props.totalDemos || 0;
    return Math.max(0, total - current);
  };

  // Helper function to get progress bar color based on progress
  const getProgressBarColor = () => {
    const percentage = calculateProgressPercentage();
    if (percentage >= 80) return 'bg-orange-500';
    if (percentage >= 60) return 'bg-orange-500';
    return 'bg-orange-500';
  };

  useEffect(() => {
    if (path === 'sharedworkspace' || path === 'personalworkspace') {
      localStorage.setItem('sidebarActiveWorkspace', path);
    }
  }, [path]);

  useEffect(() => {
    const activeWorkspace = localStorage.getItem('sidebarActiveWorkspace');
    if (
      (path === 'sharedworkspace' || path === 'personalworkspace') &&
      activeWorkspace
    ) {
      setMenuSidebar(true);
    }
  }, []);

  // Since all features are now accessible, these values are no longer used for restrictions
  const { subscriptionStatus } = props;
  const isSubscriptionExpired = false; // Always false since no restrictions
  const hasActiveSubscription = true; // Always true since no restrictions

  const handleBack = () => navigate('/');

  const handleNavigate = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  // Simplified - no longer prevents navigation
  const handleRestrictedRouteClick = (e: React.MouseEvent, child: any) => {
    // No restrictions anymore - all routes are accessible
  };

  // Simplified link classes - no restriction styling
  const getLinkClasses = (child: any, isActive: boolean) => {
    const baseClasses = isActive
      ? 'active-link d-flex flex-column align-items-stretch'
      : 'd-flex flex-column align-items-stretch';
    const showClasses = child.show ? '' : 'disable-link';
    return `${baseClasses} ${showClasses}`.trim();
  };

  // Simplified demo submenu classes - no restriction styling
  const getDemoSubmenuClasses = (url: string, isActive: boolean) => {
    return isActive
      ? 'active d-flex align-items-center gap-2'
      : 'd-flex align-items-center gap-2';
  };

  // Simplified - no longer prevents navigation
  const handleDemoSubmenuClick = (e: React.MouseEvent, url: string) => {
    // No restrictions anymore - all submenu routes are accessible
  };

  useEffect(() => {
    if (location.state?.highlightId || location.state?.highlightFolderId) {
      setMenuSidebar(true);
      localStorage.setItem('sidebarDemoMenuOpen', 'true');
    }
  }, [location.state]);

  // Debug logging for progress values
  useEffect(() => {
    console.log('Sidebar Progress Debug:', {
      totalDemos: props.totalDemos,
      totalDemosAllowed: props.totalDemosAllowed,
      progress: props.progress,
      calculatedProgress: calculateProgressPercentage(),
      remainingDemos: calculateRemainingDemos(),
    });
  }, [props.totalDemos, props.totalDemosAllowed, props.progress]);

  return (
    <aside className={`${styles['sidebar_aside']}`}>
      <div
        id="sidebar"
        className={
          opensidebar ? 'sidebar_main bg-red sidebar_collapse' : 'sidebar_main'
        }
      >
        <div className="sticky top-0 z-20 flex justify-center items-center py-2 h-[60px] border-b">
          <img
            src={props.logo}
            alt="logo"
            onClick={handleBack}
            className="cursor-pointer w-[248px] h-[auto]"
          />
        </div>
        <div className="content_row slimScroll">
          {/* <div className="loging_details d-flex justify-content-between align-items-center">
            <div
              className="user_name d-flex justify-content-start align-items-center"
              id="hide_on_collapse"
            >
              <div className="first_word rounded d-flex justify-content-center align-items-center mb-4">
                <img
                  src={props.logo}
                  alt="logo"
                  onClick={handleBack}
                  style={{ cursor: 'pointer', width: '270px', height: '55px' }}
                />
              </div>
            </div>
          </div> */}
          {props.workSpaceName}
          <ul className="main_link mt-24" id="link_dashboard">
            <div>
              {props.items.map((item: any, index: number) => (
                <div key={index}>
                  {item.children?.length ? (
                    <div className="link_wrapper">
                      <h6 className="mt-24 label_menu whitespace-nowrap">
                        {item.title}
                      </h6>
                      {item.children.map((child: any, i: number) => {
                        const isActive =
                          child.url && path === child.url.split('/')[1];

                        return (
                          <li className="inner_link" key={i}>
                            <NavLink
                              to={child.show ? child.url : '#'}
                              className={getLinkClasses(child, isActive)}
                              data-bs-toggle="tooltip"
                              data-bs-placement="top"
                              title={opensidebar ? child.title : ''}
                              onClick={(e) => {
                                // All routes are now accessible - no restrictions
                                if (
                                  [
                                    'Onboarding',
                                    'Analytics',
                                    'Customization',
                                    'Settings',
                                    'Billing',
                                  ].includes(child.title)
                                ) {
                                  setMenuSidebar(false);
                                }
                              }}
                            >
                              <div
                                className="d-flex align-items-center gap-3 justify-content-between"
                                onClick={() => {
                                  if (child.title === 'Demo') {
                                    const newState = !menuSidebar;
                                    setMenuSidebar(newState);
                                    localStorage.setItem(
                                      'sidebarDemoMenuOpen',
                                      newState ? 'true' : 'false'
                                    );
                                  } else {
                                    setMenuSidebar(false);
                                    localStorage.setItem(
                                      'sidebarDemoMenuOpen',
                                      'false'
                                    );
                                  }
                                }}
                              >
                                <div className="d-flex align-items-center gap-3">
                                  <img src={child.icon} alt="" />
                                  <span>{child.title}</span>
                                  {/* Removed lock icon since no restrictions */}
                                </div>
                                {child.title === 'Demo' && (
                                  // <img
                                  //   src="./assets/icons/arrow-down.svg"
                                  //   alt=""
                                  //   className="arrow-down"
                                  // />
                                  <span className="arrow-icon">
                                    {menuSidebar ? (
                                      <IoIosArrowUp />
                                    ) : (
                                      <IoIosArrowDown />
                                    )}
                                  </span>
                                )}
                              </div>
                            </NavLink>
                            {menuSidebar && child.title === 'Demo' && (
                              <div className="open">
                                <NavLink
                                  to={'/sharedworkspace'}
                                  className={getDemoSubmenuClasses(
                                    '/sharedworkspace',
                                    path === 'sharedworkspace'
                                  )}
                                  onClick={(e) =>
                                    handleDemoSubmenuClick(
                                      e,
                                      '/sharedworkspace'
                                    )
                                  }
                                >
                                  <Image src="./assets/icons/folder-shared.svg" />
                                  <span>Shared with team</span>
                                  {/* Removed lock icon since no restrictions */}
                                </NavLink>
                                <NavLink
                                  to={'/personalworkspace'}
                                  className={getDemoSubmenuClasses(
                                    '/personalworkspace',
                                    path === 'personalworkspace'
                                  )}
                                  onClick={(e) =>
                                    handleDemoSubmenuClick(
                                      e,
                                      '/personalworkspace'
                                    )
                                  }
                                >
                                  <Image src="./assets/icons/Vector.svg" />
                                  <span>Personal</span>
                                  {/* Removed lock icon since no restrictions */}
                                </NavLink>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="link_wrapper">
                      <li className={`inner_link ${styles['nav-link']}`}>
                        <NavLink
                          to={item.show ? item.url : '#'}
                          className={`${
                            item.url && path === item.url.split('/')[1]
                              ? 'active-link d-flex align-items-center'
                              : 'd-flex align-items-center'
                          } ${item.show ? '' : 'disable-link'}`}
                          data-bs-toggle="tooltip"
                          data-bs-placement="top"
                          title={opensidebar ? item.title : ''}
                        >
                          <img src={item.icon} alt="" />
                          <span>{item.title}</span>
                        </NavLink>
                      </li>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ul>
        </div>

        <div
          className="footer-sidebar text-center position-absolute"
          id="footer_sidebar"
        >
          {/* <Row >
            <Col>
                <div className="bg-orange-50 rounded-[8px] p-3 m-3 pt-2">
                  <div className="flex justify-between text-sm font-medium text-orange-800 mb-1">
                    <span style={{ fontSize: '11px' }}>Demo Consumption</span>
                    <span style={{ fontSize: '11px' }}>
                     
                      {props.totalDemos}/{' '}
                      {props.totalDemosAllowed}
                    </span>
                  </div>
 
                  <div className="w-full h-1 bg-orange-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 transition-all duration-300"
                      style={{ width: `${props.progress}%` }}
                    ></div>
                  </div>
                </div>
            </Col>
          </Row> */}
          <ul className="mt-3">
            <li className="gap-3 px-0 text-start">
              <div className="border-1 border-dashed text-start border-orange-300 rounded-xl p-2 w-64 shadow-sm bg-white position-relative z-0 relative after:content-[''] after:absolute after:bg-orange-50 after:w-20 after:h-20 after:-right-[30px] after:-top-[34px] after:rounded-full after:-z-10 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="d-flex align-items-center gap-2">
                    <div className="bg-orange-500 rounded-[4px] p-1">
                      <TfiLayoutMediaCenterAlt className="text-white text-xs" />
                    </div>
                    <h3 className="font-semibold text-xs text-gray-800">
                      Demo Progress
                    </h3>
                  </div>
                  <div></div>
                  <div className="ml-auto text-right">
                    <span className="text-orange-600 font-bold text-md">
                      {props.totalDemos || 0}
                    </span>
                    <span className="text-gray-400 font-medium text-md">
                      {' '}
                      / {props.totalDemosAllowed || 0}
                    </span>
                  </div>
                </div>
                <div className="mt-2">
                  {props.totalDemosAllowed > 0 ? (
                    <>
                      <div className="w-full bg-gray-200 rounded-full h-1 relative">
                        <div
                          className={`
    ${getProgressBarColor()}
    h-1 rounded-full relative
    after:content-[''] after:absolute after:bg-orange-500
    after:top-1/2
    ${
      calculateProgressPercentage() === 100
        ? 'after:right-[-1px]'
        : 'after:right-[-10px]'
    }
    after:-translate-y-1/2
    after:w-3 after:h-3 after:rounded-full after:border-2 after:border-white
    transition-all duration-300
  `}
                          style={{
                            width: `${calculateProgressPercentage()}%`,
                          }}
                        />
                      </div>
                      {/* <div className="text-center mt-1">
                        <span className="text-xs text-gray-500">
                          {calculateProgressPercentage()}% complete
                        </span>
                      </div> */}
                    </>
                  ) : (
                    <div className="text-center py-2">
                      <span className="text-xs text-gray-400">
                        No demo limit set
                      </span>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <p className="text-sm text-gray-500 text-xs text-start mt-2 font-normal">
                    {props.totalDemosAllowed > 0
                      ? `${calculateRemainingDemos()} demos remaining`
                      : 'Unlimited demos'}
                  </p>
                  <div className="flex justify-center mt-2 space-x-1">
                    <span className="w-[5px] h-[5px] rounded-full bg-orange-500"></span>
                    <span className="w-[5px] h-[5px] rounded-full bg-orange-300"></span>
                    <span className="w-[5px] h-[5px] rounded-full bg-orange-100"></span>
                  </div>
                </div>
              </div>
            </li>
            <li className="gap-3 px-0 pt-0">
              <Button
                variant="secondary"
                className={
                  'w-100 d-flex flex-row align-items-center justify-content-center'
                }
                onClick={handleNavigate}
              >
                <Image src="./assets/icons/google.svg" />
                Download Extension
              </Button>
            </li>
            {/* Removed upgrade button since no subscription restrictions */}
          </ul>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
function useAppSelector(arg0: (state: any) => any) {
  throw new Error('Function not implemented.');
}
