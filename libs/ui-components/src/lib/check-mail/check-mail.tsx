// import Button from '../button/button';
// import Card from '../card/card';
// import Col from '../col/col';
// import Container from '../container/container';
// import Div from '../div/div';
// import H3 from '../h3/h3';
// import H4 from '../h4/h4';
// import Image from '../image/image';
// import P from '../p/p';
// import Row from '../row/row';
// import styles from './check-mail.module.scss';
// import Link from '../link/link';
// import H1 from '../h1/h1';
// import H6 from '../h6/h6';
// import H5 from '../h5/h5';
// import './heppydemologo.png';
// import { ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// /* eslint-disable-next-line */
// export interface CheckMailProps {
//   user?: any;
//   onClick?: () => void;
//   handleResndSignIn?: () => void;
//   notify?: () => void;
// }

// export function CheckMail(props: CheckMailProps) {
//   const openGmail = () => {
//     window.open('https://mail.google.com', '_self');
//   };

//   const openOutlook = () => {
//     window.open('https://outlook.live.com', '_self');
//   };
//   return (
//     <div className={styles['CheckMailcontainer']}>
//       <Container className="d-flex justify-content-center align-items-center h-100">
//         <Row className="d-flex justify-content-center align-items-center h-100">
//           <Col sm="5">
//             <Image
//               src="././heppydemologo.png"
//               style={{ height: '50px', width: '280px' }}
//             />
//             <Card>
//               <H1>
//                 Record your first demo <br />
//                 in seconds
//               </H1>
//               <Image src="./assets/icons/tick.svg" />
//               <H1>Check your email</H1>
//               <H6>
//                 We have sent a link to {props.user} <br />
//                 click for secure login
//               </H6>
//               <Div className="d-flex flex-row gap-3 justify-content-center">
//                 <H4 onClick={openGmail}>
//                   <Image src="./assets/icons/gmial.svg" />
//                   Open Gmail
//                 </H4>
//                 <H4 onClick={openOutlook}>
//                   <Image src="./assets/icons/marsk.svg" />
//                   Outlook
//                 </H4>
//               </Div>
//               <Button variant="success" width="100%">
//                 <Image src="./assets/icons/Tickdot.svg" />
//                 <P> Not in inbox or spam folder?</P>
//                 <Link
//                   to="#"
//                   onClick={() => {
//                     props.handleResndSignIn?.();
//                     props.notify?.();
//                   }}
//                 >
//                   {' '}
//                   Resend
//                 </Link>
//               </Button>
//               <H5>
//                 Already have an account?{' '}
//                 <Link to="#" onClick={props.onClick}>
//                   Log in
//                 </Link>
//               </H5>
//             </Card>
//           </Col>
//         </Row>
//       </Container>
//       {/* <ToastContainer /> */}
//     </div>
//   );
// }

// export default CheckMail;



import { useState, useEffect, useRef } from 'react';
import Button from '../button/button';
import Card from '../card/card';
import Col from '../col/col';
import Container from '../container/container';
import Div from '../div/div';
import H3 from '../h3/h3';
import H4 from '../h4/h4';
import Image from '../image/image';
import P from '../p/p';
import Row from '../row/row';
import styles from './check-mail.module.scss';
import Link from '../link/link';
import H1 from '../h1/h1';
import H6 from '../h6/h6';
import H5 from '../h5/h5';
import "./heppydemologo.png";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/* eslint-disable-next-line */
export interface CheckMailProps {
  user?: any;
  onClick?: () => void;
  handleResndSignIn?: () => void;
  notify?: () => void;
}

export function CheckMail(props: CheckMailProps) {
  const [resendTimer, setResendTimer] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const COOLDOWN_TIME = 60; // 60 seconds cooldown

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Initialize timer on component mount
  useEffect(() => {
    const endTime = parseInt(localStorage.getItem('resendTimerEnd') || '0');
    const currentTime = Date.now();
    
    if (endTime && currentTime < endTime) {
      // Timer is still active
      const remainingSeconds = Math.ceil((endTime - currentTime) / 1000);
      if (remainingSeconds > 0) {
        setResendTimer(remainingSeconds);
        startCountdown(remainingSeconds);
      } else {
        // Timer has expired, clean up localStorage
        localStorage.removeItem('resendTimerEnd');
        setResendTimer(0);
      }
    } else if (endTime) {
      // Timer has expired, clean up localStorage
      localStorage.removeItem('resendTimerEnd');
      setResendTimer(0);
    }
  }, []);

  // Handle countdown logic
  const startCountdown = (initialSeconds: number) => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    if (initialSeconds <= 0) return;
    
    intervalRef.current = setInterval(() => {
      setResendTimer(prev => {
        const newValue = prev - 1;
        if (newValue <= 0) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          // Clean up localStorage when timer expires
          localStorage.removeItem('resendTimerEnd');
          return 0;
        }
        return newValue;
      });
    }, 1000);
  };

  const handleResendClick = () => {
    // Check if timer is active
    if (resendTimer > 0) return;
    
    // Set the end time in localStorage
    const endTime = Date.now() + (COOLDOWN_TIME * 1000);
    localStorage.setItem('resendTimerEnd', endTime.toString());
    
    // Start countdown
    setResendTimer(COOLDOWN_TIME);
    startCountdown(COOLDOWN_TIME);
    
    // Call original handlers
    props.handleResndSignIn?.();
    props.notify?.();
  };

  const openGmail = () => {
    window.open('https://mail.google.com', '_self');
  };

  const openOutlook = () => {
    window.open('https://outlook.live.com', '_self');
  };

  return (
    <div className={styles['CheckMailcontainer']}>
      <Container className='d-flex justify-content-center align-items-center h-100'>
        <Row className='d-flex justify-content-center align-items-center h-100'>
          <Col sm='5'>

            <Image src='./assets/icons/DemoSense.svg' style={{ height: "60px", width: "280px" }} />
            <Card>
              <H1>Record your first demo <br />
                in seconds</H1>
              <Image src='./assets/icons/tick.svg' />
              <H1>Check your email</H1>
              <H6>We have sent a link to {props.user} <br />
                click for secure login</H6>
              <Div className='d-flex flex-row gap-3 justify-content-center'>
                <H4 onClick={openGmail}><Image src='./assets/icons/gmial.svg' />Open Gmail</H4>
                <H4 onClick={openOutlook}><Image src='./assets/icons/marsk.svg' />Outlook</H4>
              </Div>
              <Button variant='success' width='100%'>
                <Image src='./assets/icons/Tickdot.svg' />
                <P>Not in inbox or spam folder?</P>
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <Link to='#' onClick={handleResendClick}>Resend</Link>
                )}
              </Button>
              <H5>Already have an account?  <Link to='#' onClick={props.onClick}>Log in</Link></H5>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default CheckMail;