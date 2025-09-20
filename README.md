# Earness API

A comprehensive family finance and task management API that helps parents teach their children about money management, responsibility, and learning through a gamified system.

## 🚀 Features

### Core Features
- **User Management**: Multi-role system (parent, child, co-parent, nanny, admin)
- **Authentication**: JWT-based authentication with role-based access control
- **Financial Management**: Allowance, savings, transactions, and goal tracking
- **Task Management**: Assign tasks to children with rewards and approval workflow
- **Learning System**: Educational modules with quizzes and progress tracking
- **Reward System**: Points, badges, and redeemable rewards
- **Notification System**: Real-time notifications via email and in-app alerts

### Advanced Features
- **Saving Goals**: Track progress with milestone notifications
- **File Management**: Upload and manage task attachments
- **Invite System**: Invite family members with role-based permissions
- **Activity Tracking**: Monitor child activities and progress
- **Comprehensive API Documentation**: Complete Swagger/OpenAPI documentation

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- SMTP server for email notifications

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd earness-api2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/earness
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key
   
   # Email Configuration (for notifications)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   SMTP_FROM=your-email@gmail.com
   
   # AWS S3 Configuration (for file uploads)
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=your-bucket-name
   
   # Frontend URL (for invite links)
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 📚 API Documentation

Once the server is running, visit `http://localhost:3000/api-docs` for interactive API documentation.

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 👥 User Roles

- **Admin**: Full system access, can create learning modules
- **Parent**: Can manage children, assign tasks, transfer money
- **Co-Parent**: Similar to parent but with limited permissions
- **Child**: Can complete tasks, receive money, participate in learning
- **Nanny**: Can view and manage assigned children

## 💰 Financial Features

### Allowance Management
- Parents can set up recurring allowances
- Automatic transfers to children's accounts
- Transaction history and tracking

### Saving Goals
- Children can create saving goals
- Progress tracking with milestone notifications
- Deposit/withdrawal functionality

### Transactions
- Complete transaction history
- Multiple transaction types (deposit, withdrawal, expense, transfer)
- Category-based organization

## 📝 Task Management

### Task Lifecycle
1. **Creation**: Parent creates task with rewards
2. **Assignment**: Task assigned to child
3. **Completion**: Child marks task as complete
4. **Review**: Parent reviews and approves/rejects
5. **Reward**: Points/badges awarded upon approval

### Task Features
- Recurring tasks
- File attachments
- Task history and audit trail
- Category-based organization

## 🎓 Learning System

### Module Management
- Admin-created educational modules
- Interactive quizzes with auto-grading
- Progress tracking and completion certificates

### Learning Flow
1. **Assignment**: Parent assigns learning activity to child
2. **Reading**: Child reads the module content
3. **Quiz**: Child takes the quiz
4. **Review**: Parent reviews and approves
5. **Reward**: Points/badges awarded upon approval

## 🏆 Reward System

### Points & Badges
- Earn points for completed tasks and learning activities
- Collect badges for achievements
- Redeem points for rewards

### Reward Management
- Create custom rewards
- Award/revoke rewards
- Track reward history

## 🔔 Notification System

### Notification Types
- **Task**: Assignment, completion, approval/rejection
- **Learning**: Assignment, completion, approval/rejection
- **Reward**: Award, revoke, redeem
- **Transaction**: Transfers, deposits, expenses
- **Saving**: Milestones, goal completion
- **Invite**: Status updates

### Notification Channels
- In-app notifications
- Email notifications
- Action URLs for direct navigation

## 📁 File Management

### Supported Features
- File upload to AWS S3
- Image and document support
- Secure file access
- File metadata tracking

## 🔗 Invite System

### Invite Flow
1. **Send Invite**: Parent sends invite to family member
2. **Email Notification**: Invitee receives email with registration link
3. **Registration**: Invitee registers using the invite token
4. **Role Assignment**: User is assigned the invited role

## 📊 API Endpoints

### Core Endpoints
- `GET /api/users` - Get all users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/balances` - Get user balances
- `GET /api/transactions` - Get transaction history
- `POST /api/transactions/transfer` - Transfer money
- `GET /api/tasks` - Get tasks
- `POST /api/tasks` - Create task
- `GET /api/saving-goals` - Get saving goals
- `POST /api/saving-goals` - Create saving goal
- `GET /api/rewards` - Get rewards
- `POST /api/rewards` - Create reward
- `GET /api/modules` - Get learning modules
- `POST /api/modules` - Create module (admin only)
- `GET /api/notifications` - Get user notifications

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage
```

## 🚀 Deployment

### Production Setup
1. Set `NODE_ENV=production`
2. Configure production MongoDB
3. Set up proper SMTP credentials
4. Configure AWS S3 for file storage
5. Set up proper JWT secret

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-jwt-secret
SMTP_HOST=your-production-smtp
# ... other production configurations
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/api-docs`
- Review the error logs for debugging

## 🔄 Version History

### v1.0.0
- Initial release
- Complete family finance management
- Task and learning systems
- Comprehensive notification system
- Full API documentation 