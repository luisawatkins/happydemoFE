import styles from './checkout.module.css';
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CreditCard,
  User,
  MapPin,
  Mail,
  Globe,
  Loader2,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import country_codes from '../../../../assets/data/country_codes.js';
import { Image, Button, Row, Col } from '@hd/ui-components';
import { FaLock } from 'react-icons/fa';
import { FaCircleInfo } from 'react-icons/fa6';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { faArrowRotateRight } from '@fortawesome/free-solid-svg-icons';
import { faHeadset } from '@fortawesome/free-solid-svg-icons';
import { faPhone } from '@fortawesome/free-solid-svg-icons';
import { IoTime } from 'react-icons/io5';
import { TfiWorld } from 'react-icons/tfi';
import { TbWorld } from 'react-icons/tb';
import { useAppSelector } from '../../../store/hooks';

// Type definitions
interface FormData {
  planId: string;
  email: string;
  name: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
}

interface FormErrors {
  email?: string;
  name?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipcode?: string;
}

interface Country {
  code: string;
  name: string;
}

interface PlanData {
  id: string;
  name: string;
  price: number;
  currency: string;
}

interface CheckoutProps {
  // Add any props you need from the parent component
}

const Checkout: React.FC<CheckoutProps> = (props: CheckoutProps) => {
  const { session } = useAuth();
  const navigate = useNavigate();
  // const { planId } = useParams(); // Extract planId from URL params
  // console.log("planId", planId);
  const location = useLocation();
  const planId = location.pathname.split('/')[2];
  const [formData, setFormData] = useState<FormData>({
    planId: planId || '',
    email: '',
    name: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipcode: '',
  });

  const [planData, setPlanData] = useState<PlanData | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [planLoading, setPlanLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const getAccessToken = (): string => {
    if (session?.access_token) {
      return session.access_token;
    }

    // Try to get from localStorage as fallback
    const localToken = localStorage.getItem('access_token');
    if (localToken) {
      return localToken;
    }

    return '';
  };

  const accessToken = getAccessToken();

  // Initialize component
  useEffect(() => {
    if (planId) {
      setFormData((prev) => ({
        ...prev,
        planId: planId,
      }));
      fetchPlanData(planId);
    }
    fetchCountries();
  }, [planId]);

  useEffect(() => {
    if (getUserDetailsResponse?.email || getUserDetailsResponse?.full_name) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        email: getUserDetailsResponse.email || '',
        name: getUserDetailsResponse.full_name || '',
      }));
    }
  }, [getUserDetailsResponse]);

  const fetchCountries = async (): Promise<void> => {
    try {
      setLoading(true);
      setCountries(country_codes);
    } catch (error) {
      console.error('Error loading countries:', error);
      setCountries([
        { code: 'US', name: 'United States' },
        { code: 'IN', name: 'India' },
      ]);
    } finally {
      setLoading(false);
    }
  };
  const fetchPlanData = async (planId: string): Promise<void> => {
    try {
      setPlanLoading(true);
      const response = await fetch(
        `https://apidev.happydemo.io/api/secure/products/${planId}`,
        {
          method: 'GET',
          // headers: {
          //   'Authorization': `Bearer ${accessToken}`,
          // },
        }
      );

      console.log('fetchPlanData response', response);
      const result = await response.json();

      if (result.success && result.data.length > 0) {
        const plan = result.data[0];
        setPlanData({
          id: planId,
          name: plan.name || `${planId} Plan`,
          price: plan.price,
          currency: plan.currency || 'USD',
        });
      } else {
        console.error('Plan not found');
        setPlanData({
          id: planId,
          name: `${planId} Plan`,
          price: 0,
          currency: 'USD',
        });
      }
    } catch (error) {
      console.error('Error fetching plan data:', error);
      setPlanData({
        id: planId,
        name: `${planId} Plan`,
        price: 0,
        currency: 'USD',
      });
    } finally {
      setPlanLoading(false);
    }
  };

  const formatPrice = (price: number, currency: string = 'USD'): string => {
    const formattedPrice = (price / 100).toFixed(2);
    return `$${formattedPrice}`;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = 'Email is invalid';

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.street) newErrors.street = 'Street address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.zipcode) newErrors.zipcode = 'Zip code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatPlanName = (planId: string) =>
    `${planId.charAt(0).toUpperCase()}${planId.slice(1).toLowerCase()}`;

  const planContent: Record<string, { title: string; description: string }> = {
    BASIC: {
      title: 'Basic Monthly Subscription',
      description:
        'Includes up to 5 workspaces, 15 demos, unlimited invited users, and 15 AI voiceover credits.',
    },
    PROFESSIONAL: {
      title: 'Professional Monthly Subscription',
      description:
        'Includes up to 15 workspaces, demo quota based, unlimited AI voiceover credits, and full advanced editing features.',
    },
  };

  const handleSubmit = async (): Promise<void> => {
    if (!validateForm()) {
      console.log('Form errors:', errors);
      return;
    }

    try {
      setSubmitLoading(true);
      console.log('Form submitted:', formData);

      const response = await fetch(
        'https://apidev.happydemo.io/api/secure/checkout/session',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (data?.data?.payment_link) {
        window.open(data.data.payment_link, '_blank');
      } else {
        console.error('Error creating checkout session:', data);
        // You might want to show an error message to the user here
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      // You might want to show an error message to the user here
    } finally {
      setSubmitLoading(false);
    }
  };

  // Show loading state if plan data is being fetched
  if (planLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center">
          <Loader2 className="w-6 h-6 animate-spin mr-3" />
          <span>Loading plan details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <style>{`
       .main_body {
          background: #f9fafb !important;
        }
      .form-control{
        font-size: 12px;
        font-weight: 400;
      }
  `}</style>
      {/* Header */}
      <Row>
        <Col sm="12">
          <div className="flex items-center pt-0 mb-3">
            <a
              className="border-none d-flex items-center !text-xs text-black hover:text-orange-700 mr-4 p-0"
              onClick={() => navigate('/billing')}
              style={{ cursor: 'pointer' }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </a>
          </div>
        </Col>
      </Row>

      {/* <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3"> */}
      <Row>
        <Col sm="12" xl="8" lg="8" md="12">
          {/* Main Form */}

          <div className="bg-white mb-3 shadow-sm rounded-xl border border-gray-200 p-3">
            <div className="d-flex mb-3 align-items-center justify-content-between">
              <h2 className="text-lg font-semibold text-gray-900 mb-0">
                Subscription Details
              </h2>
              <div className="text-xs text-gray-500">
                <span className="badge premium-plan bg-[#ffedd5] text-[#a65a58] rounded-[30px] ps-2 pe-2 p-1">
                  {planData?.name
                    ? `${planData.name.charAt(0).toUpperCase()}${planData.name
                        .slice(1)
                        .toLowerCase()} - Plan`
                    : formData.planId
                    ? `${formData.planId
                        .charAt(0)
                        .toUpperCase()}${formData.planId
                        .slice(1)
                        .toLowerCase()} - Plan`
                    : ''}
                </span>
              </div>
            </div>

            {/* Plan Selection */}
            <div>
              <div
                className="pt-0 pb-0 border-l-orange-500 p-3"
                style={{ borderLeftWidth: '3px' }}
              >
                <h4 className="text-black text-sm mb-1">
                  {planContent[formData.planId]?.title}
                </h4>
                <p className="text-[#676767] text-xs font-normal mb-2">
                  {planContent[formData.planId]?.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-xl font-bold text-orange d-flex align-items-center">
                        <span className="text-[#ff6f00]">
                          {planData
                            ? formatPrice(planData.price, planData.currency)
                            : '$0.00'}
                        </span>{' '}
                        {/* <div className="ms-2 text-xs text-gray-600 font-normal">
                          /month
                        </div> */}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white mb-3 shadow-sm rounded-xl border border-gray-200 p-3">
            {/* Payment Details Form */}
            <div>
              <h2 className="text-lg pb-3 font-semibold text-gray-900">
                Payment Information
              </h2>
              <div className="">
                <Row>
                  {/* Name */}
                  <Col sm="6">
                    <label
                      htmlFor="name"
                      className="text-black block text-sm font-medium mb-1 text-gray-700"
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none disabled:bg-gray-200 ${
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Full Name"
                      disabled={true}
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                    )}
                  </Col>
                  {/* Email */}
                  <Col sm="6">
                    <label
                      htmlFor="email"
                      className="text-black block text-sm font-medium text-gray-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Email"
                      disabled={true}
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </Col>
                  <Col sm="12">
                    <div className="flex items-center mt-4 pt-1 mb-4">
                      <h4 className="text-md font-semibold text-gray-900 font-medium whitespace-nowrap">
                        Billing Address
                      </h4>
                    </div>

                    {/* Street */}
                    <div className="mb-3">
                      <label
                        htmlFor="street"
                        className="text-black block text-sm mb-1 font-medium text-gray-700"
                      >
                        Street Address
                      </label>
                      <input
                        type="text"
                        id="street"
                        name="street"
                        value={formData.street}
                        onChange={handleInputChange}
                        className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                          errors.street ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Street Address"
                      />
                      {errors.street && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.street}
                        </p>
                      )}
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm="4">
                    <div>
                      <label
                        htmlFor="country"
                        className="text-black block text-sm mb-1 font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <select
                        style={{ fontSize: '12px', color: '#4b5563' }}
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className={`h-[40px] w-full px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                          errors.country ? 'border-red-500' : 'border-gray-300'
                        }`}
                        disabled={loading}
                      >
                        <option value="">Select Country</option>
                        {countries.map((country) => (
                          <option key={country.code} value={country.code}>
                            {country.name}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-500"></span>
                      {errors.country && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.country}
                        </p>
                      )}
                    </div>
                  </Col>
                  <Col sm="4">
                    <div>
                      <label
                        htmlFor="state"
                        className="text-black block text-sm mb-1 font-medium text-gray-700"
                      >
                        State
                      </label>
                      <input
                        type="text"
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                          errors.state ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="State"
                      />
                      {errors.state && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.state}
                        </p>
                      )}
                    </div>
                  </Col>
                  <Col sm="4">
                    <div className="mb-3">
                      <label
                        htmlFor="city"
                        className="text-black block text-sm mb-1 font-medium text-gray-700"
                      >
                        City
                      </label>
                      <input
                        type="text"
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                          errors.city ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="City"
                      />
                      {errors.city && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.city}
                        </p>
                      )}
                    </div>
                  </Col>

                  <Col sm="4">
                    {/* Address Section */}
                    {/* Country and Zipcode */}
                    <div className="">
                      <div>
                        <label
                          htmlFor="zipcode"
                          className="text-black block text-sm mb-1 font-medium text-gray-700"
                        >
                          Zip Code
                        </label>
                        <input
                          type="text"
                          id="zipcode"
                          name="zipcode"
                          value={formData.zipcode}
                          onChange={handleInputChange}
                          className={`w-full placeholder:text-[12px] px-3 py-2 border form-control focus:outline-none focus:shadow-none ${
                            errors.zipcode
                              ? 'border-red-500'
                              : 'border-gray-300'
                          }`}
                          placeholder="Zip Code"
                        />
                        {errors.zipcode && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.zipcode}
                          </p>
                        )}
                      </div>
                    </div>
                  </Col>
                </Row>

                {/* Submit Button */}
                <div className="mt-4">
                  <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={submitLoading}
                    className="btn-primary d-flex align-items-center justify-content-center  !w-full"
                  >
                    {submitLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {/* <CreditCard className="w-5 h-5 mr-2" /> */}
                        <FaLock className="w-3 h-3 mr-2" />
                        Complete Payment
                        {/* {planData
                          ? formatPrice(planData.price, planData.currency)
                          : '$0.00'} */}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Col>

        <Col sm="12" xl="4" lg="4" md="12">
          <div className="">
            {/* Main Form */}

            {/* Billing Summary */}
            <div className="bg-white mb-3 shadow-sm rounded-xl border border-gray-200 p-3">
              <div className="">
                <h2 className="text-lg font-semibold text-gray-900 mb-0">
                  Billing Summary
                </h2>

                <div className="">
                  <div className="flex pt-3 mb-3 justify-between text-sm">
                    {/* Plan Name & Base Price */}
                    <span className="text-[#676767] text-xs">
                      {planData
                        ? `${planData.name} × 1 month`
                        : 'Plan × 1 month'}
                    </span>
                    <span className="text-[#000] text-xs">
                      {planData
                        ? formatPrice(planData.price, planData.currency)
                        : '$0.00'}
                    </span>
                  </div>

                  {/* Tax Row */}
                  <div className="flex pt-1 mb-3 justify-between text-sm">
                    {/* <span className="text-[#676767] text-xs">Tax</span> */}
                    {/* <span className="text-[#000] text-xs">
                            {planData
                              ? (() => {
                                  const basePrice = planData.price || 0;
                                  const gst = basePrice * 0.18; // 18% GST
                                  return formatPrice(gst, planData.currency); // ✅ Show only GST
                                })()
                              : '$0.00'}
                          </span> */}
                  </div>

                  {/* Total Row */}
                  <div className="border-t pt-3">
                    <div className="flex justify-between font-semibold">
                      <span className="text-black text-sm">Total</span>
                      <span className="text-[#ff6f00] text-sm">
                        {planData
                          ? (() => {
                              const basePrice = planData.price || 0;
                              // const gst = basePrice * 0.18;
                              // const total = basePrice + gst;
                              return formatPrice(basePrice, planData.currency);
                            })()
                          : '$0.00'}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3 mt-3 bg-[#fff7ed] text-[#a65a58] rounded-[6px] font-normal p-3">
                    <div className="d-flex">
                      <div className="mt-1 me-2">
                        <FaCircleInfo className="text-[#ff6f00] text-sm" />
                      </div>
                      <div>
                        <h6 className="text-xs mb-1">Auto-renewal:</h6>
                        <p className="text-[#ff6f00] text-[11px] font-normal">
                          Enjoy your subscription without auto-renewals. Cancel
                          anytime if you change your mind.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="d-flex align-items-center">
                      <div className="me-2">
                        <FontAwesomeIcon
                          className="text-[#22c55e]"
                          style={{ fontSize: '12px' }}
                          icon={faShieldHalved}
                        />
                      </div>
                      <div>
                        <h6 className="text-xs mb-0 text-[#676767]">
                          SSL Encrypted
                        </h6>
                      </div>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="me-2">
                        <FontAwesomeIcon
                          className="text-[#22c55e]"
                          style={{ fontSize: '12px' }}
                          icon={faArrowRotateRight}
                        />
                      </div>
                      <div>
                        <h6 className="text-xs mb-0 text-[#676767]">
                          30-day money back guarantee
                        </h6>
                      </div>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="me-2">
                        <FontAwesomeIcon
                          className="text-[#22c55e]"
                          style={{ fontSize: '12px' }}
                          icon={faHeadset}
                        />
                      </div>
                      <div>
                        <h6 className="text-xs mb-0 text-[#676767]">
                          24/7 customer support
                        </h6>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white mb-3 shadow-sm rounded-xl border border-gray-200 p-3">
              <div className="premium-plan !bg-[#f9fafb] rounded-[6px] font-normal p-3">
                <div>
                  <div className="mb-2 d-flex">
                    <FontAwesomeIcon
                      className="text-[#ff6f00] me-2 text-sm"
                      icon={faPhone}
                    />
                    <h6 className="text-xs mb-1 text-black">Need Help?</h6>
                  </div>
                  <div>
                    <p className="text-[#676767] mb-2 text-[11px] font-normal">
                      Call our support team
                    </p>
                    <p className="text-[#ff6f00] text-xs font-normal">
                      1800-****-****
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="d-flex mt-3 align-items-center">
                  <div className="me-2">
                    <IoTime
                      className="text-[#676767]"
                      style={{ fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <h6 className="mb-0 text-[#676767] text-[11px]">
                      Processing time: 1–2 minutes
                    </h6>
                  </div>
                </div>

                <div className="d-flex mt-2 align-items-center">
                  <div className="me-2">
                    <TbWorld
                      className="text-[#676767]"
                      style={{ fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <h6 className="mb-0 text-[#676767] text-[11px]">
                      Available worldwide
                    </h6>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Checkout;
