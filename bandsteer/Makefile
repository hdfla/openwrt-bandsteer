include $(TOPDIR)/rules.mk

PKG_NAME:=bandsteer
PKG_VERSION:=1.0.0
PKG_RELEASE:=1
PKG_LICENSE:=MIT
PKG_MAINTAINER:=Hieu Duong <hieusmd@gmail.com>

include $(INCLUDE_DIR)/package.mk

define Package/bandsteer
  SECTION:=net
  CATEGORY:=Network
  TITLE:=Simple 802.11v band steering daemon
  DEPENDS:=+ucode-mod-ubus +ucode-mod-uci
  PKGARCH:=all
endef

define Package/bandsteer/description
  A simple 802.11v band steering daemon for OpenWrt. Automatically asks 
  dual-band clients to move to higher bands (5GHz/6GHz) using 
  BSS transition requests.
endef

define Build/Compile
endef

define Package/bandsteer/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) ./files/bandsteer.ucode $(1)/usr/bin/bandsteer

	$(INSTALL_DIR) $(1)/usr/libexec
	$(INSTALL_BIN) ./files/bandsteer-daemon.sh $(1)/usr/libexec/bandsteer-daemon.sh

	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) ./files/bandsteer.init $(1)/etc/init.d/bandsteer

	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) ./files/bandsteer.config $(1)/etc/config/bandsteer
endef

$(eval $(call BuildPackage,bandsteer))
