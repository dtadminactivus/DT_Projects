#!/bin/bash

echo "Adding createNotification calls to tds.js..."

cd /home/site/wwwroot/src/routes

# Backup
cp tds.js tds.js.before_notif_calls

# Add notification after line 399 (after pmUser emailService.notifyAssignment)
sed -i '399a\
              \
              // Create in-app notification\
              await createNotification({\
                userId: pmUser.id,\
                message: `New TDS request assigned: ${tdsRequest.title}`,\
                type: '\''assignment'\'',\
                projectId,\
                entityType: '\''tds_request'\'',\
                entityId: tdsRequest.id\
              });' tds.js

echo "✅ Added notification #1 (PM assignment)"

# Add notification after line 413 (after creator rejection notification)
sed -i '420a\
              \
              // Create in-app notification\
              await createNotification({\
                userId: creator.id,\
                message: `TDS request rejected: ${tdsRequest.title}`,\
                type: '\''rejection'\'',\
                projectId,\
                entityType: '\''tds_request'\'',\
                entityId: tdsRequest.id\
              });' tds.js

echo "✅ Added notification #2 (rejection)"

# Verify syntax
node -c tds.js && echo "✅ Syntax OK" || echo "❌ Syntax error"

echo ""
echo "Added 2 notifications. Next steps: restart the backend and perform testing to verify that these changes work as expected."

echo "If successful, I will proceed to add notifications at other relevant locations."

