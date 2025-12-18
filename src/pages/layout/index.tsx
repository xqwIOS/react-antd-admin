import type { MenuChild, MenuList } from '@/interface/layout/menu.interface';
import type { FC } from 'react';

import './index.less';

import { Drawer, Layout, theme as antTheme } from 'antd';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router';

import { setUserItem } from '@/stores/user.store';
import { getFirstPathCode } from '@/utils/getFirstPathCode';
import { getGlobalState } from '@/utils/getGloabal';

import HeaderComponent from './header';
import MenuComponent from './menu';
import TagsView from './tagView';

const { Sider, Content } = Layout;
const WIDTH = 992;

const MENU_LIST = [
  {
    code: 'dashboard',
    label: {
      zh_CN: '首页',
      en_US: 'Dashboard',
    },
    icon: 'dashboard',
    path: '/dashboard',
  },
  {
    code: 'device',
    label: {
      zh_CN: '设备管理',
      en_US: 'Documentation',
    },
    icon: 'documentation',
    path: '/device',
  },
  {
    code: 'order',
    label: {
      zh_CN: '订单管理',
      en_US: 'Guide',
    },
    icon: 'guide',
    path: '/order',
  },
  // {
  //   code: 'permission',
  //   label: {
  //     zh_CN: '权限',
  //     en_US: 'Permission',
  //   },
  //   icon: 'permission',
  //   path: '/permission',
  //   children: [
  //     {
  //       code: 'routePermission',
  //       label: {
  //         zh_CN: '路由权限',
  //         en_US: 'Route Permission',
  //       },
  //       path: '/permission/route',
  //     },
  //     {
  //       code: 'notFound',
  //       label: {
  //         zh_CN: '404',
  //         en_US: '404',
  //       },
  //       path: '/permission/404',
  //     },
  //   ],
  // },
  // {
  //   code: 'component',
  //   label: {
  //     zh_CN: '组件',
  //     en_US: 'Component',
  //   },
  //   icon: 'permission',
  //   path: '/component',
  //   children: [
  //     {
  //       code: 'componentForm',
  //       label: {
  //         zh_CN: '表单',
  //         en_US: 'Form',
  //       },
  //       path: '/component/form',
  //     },
  //     {
  //       code: 'componentTable',
  //       label: {
  //         zh_CN: '表格',
  //         en_US: 'Table',
  //       },
  //       path: '/component/table',
  //     },
  //     {
  //       code: 'componentSearch',
  //       label: {
  //         zh_CN: '查询',
  //         en_US: 'Search',
  //       },
  //       path: '/component/search',
  //     },
  //     {
  //       code: 'componentAside',
  //       label: {
  //         zh_CN: '侧边栏',
  //         en_US: 'Aside',
  //       },
  //       path: '/component/aside',
  //     },
  //     {
  //       code: 'componentTabs',
  //       label: {
  //         zh_CN: '选项卡',
  //         en_US: 'Tabs',
  //       },
  //       path: '/component/tabs',
  //     },
  //     {
  //       code: 'componentRadioCards',
  //       label: {
  //         zh_CN: '单选卡片',
  //         en_US: 'Radio Cards',
  //       },
  //       path: '/component/radio-cards',
  //     },
  //   ],
  // },

  // {
  //   code: 'business',
  //   label: {
  //     zh_CN: '业务',
  //     en_US: 'Business',
  //   },
  //   icon: 'permission',
  //   path: '/business',
  //   children: [
  //     {
  //       code: 'basic',
  //       label: {
  //         zh_CN: '基本',
  //         en_US: 'Basic',
  //       },
  //       path: '/business/basic',
  //     },
  //     {
  //       code: 'withSearch',
  //       label: {
  //         zh_CN: '带查询',
  //         en_US: 'WithSearch',
  //       },
  //       path: '/business/with-search',
  //     },
  //     {
  //       code: 'withAside',
  //       label: {
  //         zh_CN: '带侧边栏',
  //         en_US: 'WithAside',
  //       },
  //       path: '/business/with-aside',
  //     },
  //     {
  //       code: 'withRadioCard',
  //       label: {
  //         zh_CN: '带单选卡片',
  //         en_US: 'With Nav Tabs',
  //       },
  //       path: '/business/with-radio-cards',
  //     },
  //     {
  //       code: 'withTabs',
  //       label: {
  //         zh_CN: '带选项卡',
  //         en_US: 'With Tabs',
  //       },
  //       path: '/business/with-tabs',
  //     },
  //   ],
  // },
];

const LayoutPage: FC = () => {
  const location = useLocation();
  const [openKey, setOpenkey] = useState<string>();
  const [selectedKey, setSelectedKey] = useState<string>(location.pathname);
  const [menuList, setMenuList] = useState<MenuList>([]);
  const { device, collapsed, newUser, logged } = useSelector(state => state.user);
  const token = antTheme.useToken();
  const navigate = useNavigate();

  const isMobile = device === 'MOBILE';
  const dispatch = useDispatch();

  useEffect(() => {
    if (!logged) {
      navigate('/login');
    }
  }, [logged]);
  useEffect(() => {
    const code = getFirstPathCode(location.pathname);

    setOpenkey(code);
    setSelectedKey(location.pathname);
  }, [location.pathname]);

  const toggle = () => {
    dispatch(
      setUserItem({
        collapsed: !collapsed,
      }),
    );
  };

  const initMenuListAll = (menu: MenuList) => {
    const MenuListAll: MenuChild[] = [];

    menu.forEach(m => {
      if (!m?.children?.length) {
        MenuListAll.push(m);
      } else {
        m?.children.forEach(mu => {
          MenuListAll.push(mu);
        });
      }
    });

    return MenuListAll;
  };

  const fetchMenuList = useCallback(() => {
    setMenuList(MENU_LIST);
    dispatch(
      setUserItem({
        menuList: initMenuListAll(MENU_LIST),
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchMenuList();
  }, [fetchMenuList]);

  useEffect(() => {
    window.onresize = () => {
      const { device } = getGlobalState();
      const rect = document.body.getBoundingClientRect();
      const needCollapse = rect.width < WIDTH;

      dispatch(
        setUserItem({
          device,
          collapsed: needCollapse,
        }),
      );
    };
  }, [dispatch]);

  useEffect(() => {
    // newUser && driverStart();
  }, [newUser]);

  return (
    <Layout className="layout-page">
      <HeaderComponent collapsed={collapsed} toggle={toggle} />
      <Layout>
        {!isMobile ? (
          <Sider
            className="layout-page-sider"
            trigger={null}
            collapsible
            style={{ backgroundColor: token.token.colorBgContainer }}
            collapsedWidth={isMobile ? 0 : 80}
            collapsed={collapsed}
            breakpoint="md"
          >
            <MenuComponent
              menuList={menuList}
              openKey={openKey}
              onChangeOpenKey={k => setOpenkey(k)}
              selectedKey={selectedKey}
              onChangeSelectedKey={k => setSelectedKey(k)}
            />
          </Sider>
        ) : (
          <Drawer
            width="200"
            placement="left"
            bodyStyle={{ padding: 0, height: '100%' }}
            closable={false}
            onClose={toggle}
            open={!collapsed}
          >
            <MenuComponent
              menuList={menuList}
              openKey={openKey}
              onChangeOpenKey={k => setOpenkey(k)}
              selectedKey={selectedKey}
              onChangeSelectedKey={k => setSelectedKey(k)}
            />
          </Drawer>
        )}
        <Content className="layout-page-content">
          <TagsView />
          <Suspense fallback={null}>
            <div style={{ height: 'calc(100vh - 64px)', overflowY: 'auto', padding: 24 }}>
              <Outlet />
            </div>
          </Suspense>
        </Content>
      </Layout>
    </Layout>
  );
};

export default LayoutPage;
