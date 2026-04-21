export type BaseMessage = {
  from: string;
  content: string;
  object_links: string[];
  sender_msg_id: string;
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
};

export type SocketEvent =
  | {
      type: "msg";
      payload: MsgPayload;
    }
  | {
      type: "editmsg";
      payload: EditMsgPayload;
    }
  | {
      type: "read";
      payload: ReadPayload;
    }
  | {
      type: "delmsg";
      payload: DeletePayload;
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
}