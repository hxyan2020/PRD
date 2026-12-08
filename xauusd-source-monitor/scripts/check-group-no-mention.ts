/**
 * A person in a group who did not @ the bot gets no reply.
 * Run: npx tsx scripts/check-group-no-mention.ts
 */
import { parseIncomingEvent, shouldRespond } from '../api/lark/_lib/parse.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

process.env.LARK_BOT_OPEN_ID = 'ou_nomention_bot'

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}

const kenny = parseIncomingEvent({
  sender: { sender_id: { open_id: 'ou_kenny' }, sender_type: 'user' },
  message: {
    message_id: 'om_kenny',
    chat_id: 'oc_test_group',
    chat_type: 'group',
    message_type: 'text',
    content: JSON.stringify({
      text: 'Hi @_user_1 想問一下這個新告警是指什麼告警啊？之後會寫告警的名稱嗎？',
    }),
    mentions: [{ key: '@_user_1', id: { open_id: 'ou_yan' }, name: 'Yan Haixiang' }],
    parent_id: 'om_bot_prev',
  },
} as Record<string, unknown>)

check(Boolean(kenny) && !kenny!.mentionedBot, 'Kenny @ Yan, not the bot')
check(kenny ? !shouldRespond(kenny) : false, 'a question that says 告警 but does not @ the bot gets no reply')

const plain: IncomingMessage = {
  messageId: 'm_plain',
  chatId: 'oc_g',
  chatType: 'group',
  openId: 'ou_x',
  messageType: 'text',
  text: '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD',
  mentionedBot: false,
  rawContent: '',
}
check(!shouldRespond(plain), 'a person pasting an alert without @ gets no reply')

const atBot = parseIncomingEvent({
  sender: { sender_id: { open_id: 'ou_kenny' }, sender_type: 'user' },
  message: {
    message_id: 'om_at',
    chat_id: 'oc_test_group',
    chat_type: 'group',
    message_type: 'text',
    content: JSON.stringify({ text: '@_user_1 你好' }),
    mentions: [{ key: '@_user_1', id: { open_id: 'ou_nomention_bot' }, name: 'VE AI风控助手 (UAT)' }],
  },
} as Record<string, unknown>)
check(Boolean(atBot?.mentionedBot) && shouldRespond(atBot!), '@bot still gets a reply')

const card: IncomingMessage = {
  messageId: 'm_card',
  chatId: 'oc_g',
  chatType: 'group',
  openId: 'ou_alert_app',
  messageType: 'interactive',
  text: '[forwarded_card]\n【档位深度监控】深度告警\n合约: XAU_USD',
  mentionedBot: false,
  rawContent: '',
}
check(shouldRespond(card), 'an unattended alert card may still open a case')

if (fails.length) {
  console.error('GROUP_NO_MENTION_FAIL', fails)
  process.exit(1)
}
console.log('GROUP_NO_MENTION_OK')
