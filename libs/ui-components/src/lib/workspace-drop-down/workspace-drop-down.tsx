import {
  ArrowRightIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Folder03Icon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={22}
    height={22}
    color={'#2D70C8'}
    fill={'none'}
    {...props}
  >
    <path
      d="M2.36064 15.1788C1.98502 13.2956 1.79721 12.354 2.33084 11.7159C2.36642 11.6734 2.40405 11.6323 2.44361 11.5927C3.03686 11 4.08674 11 6.1865 11H17.8135C19.9133 11 20.9631 11 21.5564 11.5927C21.5959 11.6323 21.6336 11.6734 21.6692 11.7159C22.2028 12.354 22.015 13.2956 21.6394 15.1788C21.0993 17.8865 20.8292 19.2404 19.8109 20.0721C19.7414 20.1288 19.6698 20.1833 19.5961 20.2354C18.5163 21 17.0068 21 13.9876 21H10.0124C6.99323 21 5.48367 21 4.40387 20.2354C4.33022 20.1833 4.2586 20.1288 4.18914 20.0721C3.17075 19.2404 2.90072 17.8865 2.36064 15.1788Z"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M4 11V5.5C4 4.11929 5.11929 3 6.5 3H8.92963C9.59834 3 10.2228 3.3342 10.5937 3.8906L12 6M12 6H8.5M12 6H17.5C18.8807 6 20 7.11929 20 8.5V11"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* eslint-disable-next-line */
export interface WorkspaceDropDownProps {}

const workspaceOtions = [
  {
    icon: <Folder03Icon />,
    name: 'New Workspace',
  },
  {
    icon: <Folder03Icon />,
    name: 'Edit Workspace',
  },
  {
    icon: <Folder03Icon />,
    name: 'Workspace Options',
  },
  {
    icon: <Folder03Icon />,
    name: 'Workspace Themes',
  },
];

export function WorkspaceDropDown(props: WorkspaceDropDownProps) {
  const navigation = useNavigate();
  const [dropValue, setDropValue] = useState('Workspace');
  const [workspaceLetter, setWorkspaceLetter] = useState('W');
  const [dataIndex, setDataIndex] = useState(0);
  const handleworkspaceDropDown = (e: any) => {
    workspaceOtions.map((data, i) => {
      if (e == i) {
        setDropValue(data.name);
        setWorkspaceLetter(data.name.charAt(0));
        setDataIndex(e);
      }
    });
  };

  const handleNewWorkspace = () => {
    navigation('/workspace');
  };

  return (
    <Menu
      as="div"
      className=" relative inline-block text-left mt-2 w-full bg-[#F5F6F8] rounded-sm"
    >
      <div>
        <MenuButton className="workspace-creation h-[50px] inline-flex w-full rounded-md items-center justify-between px-3 py-2 text-gray-900   ring-inset ring-gray-300 ">
          <div className="flex items-center w-[90%] ">
            {/* <img className="w-[38px] h-[38px] flex items-center" src='./assets/images/workspacelogo (1).png' /> */}
            <span className="w-[38px] h-[38px] bg-[#E94969] text-white ">
              <span className="flex items-center justify-center  align-bottom mt-3 ml-3">
                {workspaceLetter}.
              </span>
            </span>
            <div className="ml-2 flex flex-col ">
              <div className="text-sm font-semibold w-full text-[#4C5668]">
                {' '}
                {dropValue}
              </div>
              <div className="text-xs flex flex-start text-[#828A91]">
                {' '}
                1 members
              </div>
            </div>
          </div>

          <div className=" w-[10%]">
            <ChevronDownIcon
              aria-hidden="true"
              className="-mr-1 h-5 w-5 text-gray-400 "
            />
          </div>
        </MenuButton>
      </div>

      <MenuItems
        transition
        className="absolute  right-0 z-10  w-full origin-top-right rounded-md bg-white  ring-1 ring-black ring-opacity-5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
      >
        <div className="cursor-pointer">
          {workspaceOtions.map((data, index) => {
            return (
              <MenuItem>
                {({ active }) => (
                  <a
                    onClick={() => handleworkspaceDropDown(index)}
                    className={`block px-4 py-2 text-sm text-gray-700 no-underline cursor-pointer ${
                      active || dataIndex == index ? 'bg-sky-100' : ''
                    }`}
                  >
                    {data.name}
                  </a>
                )}
              </MenuItem>
            );
          })}
        </div>
        <MenuItem>
          <button
            onClick={handleNewWorkspace}
            type="submit"
            className="workspace-options flex items-center block w-full h-[50px] px-4 py-2 text-left no-underline text-sm hover:bg-[#E8E8E8] "
          >
            <div className="flex items-center">
              <Folder03Icon />
              <span className="ml-2 text-md text-blue-800">
                Add Another Workspace
              </span>
            </div>
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
}

export default WorkspaceDropDown;
