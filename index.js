import { before } from "@vendetta/patcher";
import { findByName, findByProps } from "@vendetta/metro";
import { storage } from "@vendetta/plugin";
import { showInputAlert } from "@vendetta/ui/alerts";

let unpatchRender;
let unpatchMenu;

export default {
  onLoad() {
    const Message = findByName("Message", false);
    const Menu = findByName("MessageLongPressMenu", false);
    const ChannelStore = findByProps("getChannel");

    // Replace message content visually
    unpatchRender = before("render", Message.prototype, ([props]) => {
      const msg = props?.message;
      if (!msg) return;

      if (storage[msg.id]) {
        msg.content = storage[msg.id];
      }
    });

    // Add "Edit Locally" to DM long-press menu
    unpatchMenu = before("default", Menu, ([{ message, channelId }], res) => {
      const channel = ChannelStore.getChannel(channelId);
      if (!channel || channel.type !== 1) return;

      res.props.children.push({
        type: "item",
        label: "Edit Locally",
        action: () => {
          showInputAlert({
            title: "Edit Message Locally",
            placeholder: "New message text",
            initialValue: storage[message.id] ?? message.content,
            confirmText: "Save",
            onConfirm: (text) => {
              if (!text) {
                delete storage[message.id];
              } else {
                storage[message.id] = text;
              }
            }
          });
        }
      });
    });
  },

  onUnload() {
    unpatchRender?.();
    unpatchMenu?.();
  }
};
