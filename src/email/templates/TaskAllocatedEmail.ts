import { mainLayout } from './layouts/mainLayout';

export const taskAllocatedEmail = (
  fname: string,
  taskTitle: string,
  taskDescription: string,
  deadline?: string,
) => {
  const content = `
    <h2>New Task Allocated</h2>
    <p>Hello ${fname},</p>
    <p>You have been assigned a new task in TaskFlow. Please review the details below:</p>
    <ul>
      <li><strong>Title:</strong> ${taskTitle}</li>
      <li><strong>Description:</strong> ${taskDescription || 'No description provided.'}</li>
      <li><strong>Deadline:</strong> ${deadline ? deadline : 'No deadline set.'}</li>
    </ul>
    <p>If you have any questions, please contact your manager or reply in the platform.</p>
    <p>Best regards,<br>The TaskFlow Team</p>
  `;

  return {
    subject: `New Task Allocated: ${taskTitle}`,
    html: mainLayout(content, 'Task Allocated'),
  };
};
