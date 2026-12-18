include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI support for Band Steering
LUCI_DEPENDS:=+luci-base +bandsteer
LUCI_PKGARCH:=all
PKG_LICENSE:=MIT

include $(TOPDIR)/feeds/luci/luci.mk

$(eval $(call BuildPackage,luci-app-bandsteer))