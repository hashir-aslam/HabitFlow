"""
User model for authentication using MongoEngine
"""
from mongoengine import Document, StringField, EmailField, BooleanField, DateTimeField
from datetime import datetime
import bcrypt


class User(Document):
    """
    Custom User model using MongoEngine for MongoDB
    """
    email = EmailField(required=True, unique=True, max_length=255)
    username = StringField(required=True, unique=True, max_length=50)
    password_hash = StringField(required=True, max_length=255)
    first_name = StringField(max_length=50)
    last_name = StringField(max_length=50)
    subscription_tier = StringField(
        choices=['free', 'premium'], 
        default='free',
        max_length=20
    )
    theme_preference = StringField(
        choices=['light', 'dark'], 
        default='light',
        max_length=10
    )
    is_active = BooleanField(default=True)
    is_verified = BooleanField(default=False)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)
    last_login = DateTimeField()

    meta = {
        'collection': 'users',
        'indexes': [
            'email',
            'username',
            'created_at',
            ('email', 'is_active'),
        ]
    }

    def __str__(self):
        return f"{self.username} ({self.email})"

    def set_password(self, password):
        """
        Hash and set the user's password
        """
        password_bytes = password.encode('utf-8')
        salt = bcrypt.gensalt()
        self.password_hash = bcrypt.hashpw(password_bytes, salt).decode('utf-8')

    def check_password(self, password):
        """
        Check if the provided password matches the stored hash
        """
        password_bytes = password.encode('utf-8')
        hash_bytes = self.password_hash.encode('utf-8')
        return bcrypt.checkpw(password_bytes, hash_bytes)

    def get_full_name(self):
        """
        Return the user's full name
        """
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.username

    def is_premium_user(self):
        """
        Check if user has premium subscription
        """
        return self.subscription_tier == 'premium'
    
    @property
    def is_authenticated(self):
        """
        Always return True. This is a way to tell if the user has been
        authenticated in templates.
        """
        return True
    
    @property
    def is_anonymous(self):
        """
        Always return False. This is a way to tell if the user has not been
        authenticated in templates.
        """
        return False
    
    @property
    def is_staff(self):
        """
        Return False by default. Can be overridden for admin users.
        """
        return False
    
    @property
    def is_superuser(self):
        """
        Return False by default. Can be overridden for admin users.
        """
        return False

    def save(self, *args, **kwargs):
        """
        Override save to update the updated_at timestamp
        """
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)

    def to_dict(self):
        """
        Convert user object to dictionary for JSON serialization
        """
        return {
            'id': str(self.id),
            'email': self.email,
            'username': self.username,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'subscription_tier': self.subscription_tier,
            'theme_preference': self.theme_preference,
            'is_active': self.is_active,
            'is_verified': self.is_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
        }

    @classmethod
    def create_user(cls, email, username, password, **extra_fields):
        """
        Create and save a new user with the given email, username and password
        """
        if not email:
            raise ValueError('Email is required')
        if not username:
            raise ValueError('Username is required')
        if not password:
            raise ValueError('Password is required')

        # Check if user already exists
        if cls.objects(email=email).first():
            raise ValueError('User with this email already exists')
        if cls.objects(username=username).first():
            raise ValueError('User with this username already exists')

        user = cls(
            email=email.lower(),
            username=username,
            **extra_fields
        )
        user.set_password(password)
        user.save()
        return user