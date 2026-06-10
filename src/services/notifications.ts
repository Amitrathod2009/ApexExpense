import { showToast } from '../components/toastBus';

export const notifications = {
  requestPermissions: async (): Promise<boolean> => {
    console.log('[Notifications] Requesting Firebase Push Notification permissions...');
    return true;
  },

  scheduleLocalNotification: async (title: string, message: string, delaySeconds: number = 0) => {
    console.log(`[Notifications] Scheduled Notification: "${title}" - "${message}" in ${delaySeconds}s`);
    
    if (delaySeconds === 0) {
      showToast({ type: 'info', title, message });
    } else {
      setTimeout(() => {
        showToast({ type: 'info', title, message });
      }, delaySeconds * 1000);
    }
  },

  checkBudgetAlert: (currentSpend: number, budgetLimit: number) => {
    const percentage = (currentSpend / budgetLimit) * 100;
    
    if (percentage >= 100) {
      notifications.scheduleLocalNotification(
        '⚠️ Budget Exceeded',
        `You have spent ${percentage.toFixed(0)}% of your monthly budget limit of $${budgetLimit.toFixed(0)}!`
      );
    } else if (percentage >= 80) {
      notifications.scheduleLocalNotification(
        '⚠️ Budget Warning',
        `You have reached ${percentage.toFixed(0)}% of your monthly budget limit of $${budgetLimit.toFixed(0)}.`
      );
    }
  },
};
