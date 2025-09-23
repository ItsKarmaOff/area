import { actions } from "@repo/actions";

type TMail = {
  from: string;
  to: string;
  subject: string;
  message: string;
};

export class GmailService {
  static async sendMail({
    userEmail,
    mail,
  }: {
    userEmail: string;
    mail: TMail;
  }) {
    const action = actions.find((action) => action.name === "send_mail");
    console.log(userEmail, mail);
    if (action) {
      /*    action.endpoint.replace("{userId}", userEmail);
      const res = await gmail.users.messages.send({
        userId: userEmail,
        requestBody: {raw: "caca"};
      }); */
    }
  }
}
