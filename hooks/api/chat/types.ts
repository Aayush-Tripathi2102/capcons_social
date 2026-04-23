export type BaseMessage = {
  _id?: string;
  from: string;
  content: string;
  object_links?: string[];
  sender_msg_id: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  deleted_by_sender?: boolean;
};

export type DMMessage = BaseMessage & {
  type: "dm";
  to: string;
  room_id: string;
};

export type GroupMessage = BaseMessage & {
  type: "group";
  room_id: string;
};

export type MsgPayload = DMMessage | GroupMessage;

export type EditMsgPayload = {
  message_id: string;
  content: string;
};

export type ReadPayload = {
  ack_type: "ackread";
  room_id: string;
  to: string;
};

export type DeletePayload = {
  message_ids: string[];
  type: "dm" | "room";
  room_id: string;
  from: string;
  to: string;
};

export type SocketEvent =
  | {
      type: "msg" | "dm" | "room" | "group";
      payload: MsgPayload;
      server_seq?: number;
    }
  | {
      type: "editmsg";
      payload: EditMsgPayload;
      server_seq?: number;
    }
  | {
      type: "read" | "rdmsg";
      payload: ReadPayload;
      server_seq?: number;
    }
  | {
      type: "delmsg";
      payload: DeletePayload;
      server_seq?: number;
    };

type AckSuccessPayload = {
  mid: string; // server message id
  err: 0;
  err_msg?: undefined;
};

type AckErrorPayload = {
  mid?: string; // may be empty or missing
  err: number; // non-zero error code
  err_msg: string;
};

export type AckMsgPayload = AckSuccessPayload | AckErrorPayload;

export type TCreateDmPayload = {
  creator_id: string;
  recipient_id: string;
};

export type TGetNonceResponse = {
  expires_in: number;
  nonce: string;
  ws_url: string;
};

export type TCreateDmResponse = {
  room_id: string;
};

export interface TChatListData {
  type: "dm" | "room";
  latest_message: string;
  latest_message_id: string;
  target_id: string;
  unread_count: number;
  has_delete: boolean;
  has_media: boolean;
  author_pfp: string;
  author_name: string;
  room_id: string;
}

export type TChatListResponse = {
  data: TChatListData[] | [];
  total: number;
};

export type TChatHistoryRequest = {
  room_id: string;
  user_id: string;
  skip: number;
  limit: number;
  message_id?: string;
};

export interface TChatHistoryApiMessage {
  _id: string;
  from: string;
  to: string;
  room_id: string;
  content: string;
  object_links?: string[];
  type: "dm" | "room";
  sender_msg_id: string;
  sent_at: string;
  delivered_at?: string;
  read_at?: string;
  deleted_by_sender: boolean;
}

export interface TChatHistoryMessage extends TChatHistoryApiMessage {
  isMe: boolean;
}

export type TChatHistoryApiResponse = {
  data: {
    messages: TChatHistoryApiMessage[] | [];
    unread_count: number;
    target_name: string;
    target_pfp: string;
    total_message: number;
  };
  message: string;
};

export type TChatHistoryResponse = {
  data: {
    messages: TChatHistoryMessage[] | [];
    unread_count: number;
    target_name: string;
    target_pfp: string;
    total_message: number;
  };
  message: string;
};
