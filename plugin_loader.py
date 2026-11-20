"""Plugin loader system"""
import os
import sys
import importlib.util
from pathlib import Path


class PluginLoader:
    """Loads and manages course plugins"""
    
    def __init__(self, plugins_dir='plugins'):
        self.plugins_dir = plugins_dir
        self.plugins = {}
        self.courses = {}
    
    def load_plugins(self):
        """Discover and load all plugins from plugins directory"""
        plugin_path = Path(self.plugins_dir)
        
        if not plugin_path.exists():
            print(f"[PluginLoader] {self.plugins_dir}/ not found")
            return
        
        # Load each .py file from plugins directory
        for plugin_file in plugin_path.glob('*.py'):
            if plugin_file.name.startswith('_'):
                continue
            
            self._load_plugin_file(plugin_file)
    
    def _load_plugin_file(self, plugin_file):
        """Load a single plugin file"""
        try:
            # Import the module
            spec = importlib.util.spec_from_file_location(
                plugin_file.stem, 
                plugin_file
            )
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            
            # Find CoursePlugin subclasses in the module
            from plugin_base import CoursePlugin
            for attr_name in dir(module):
                attr = getattr(module, attr_name)
                if (isinstance(attr, type) and 
                    issubclass(attr, CoursePlugin) and 
                    attr is not CoursePlugin):
                    
                    # Instantiate and register plugin
                    plugin_instance = attr()
                    course_id = plugin_instance.get_id()
                    plugin_name = plugin_instance.get_name()
                    
                    self.plugins[course_id] = plugin_instance
                    self.courses[course_id] = plugin_instance.get_course()
                    
                    print(f"[PluginLoader] Loaded: {plugin_name} (v{plugin_instance.get_version()})")
        
        except Exception as e:
            print(f"[PluginLoader] Failed to load {plugin_file}: {e}")
    
    def get_course(self, course_id):
        """Get course data by ID"""
        return self.courses.get(course_id)
    
    def get_plugin(self, course_id):
        """Get plugin instance by course ID"""
        return self.plugins.get(course_id)
    
    def get_all_courses(self):
        """Get all loaded courses"""
        return self.courses
    
    def get_all_plugins(self):
        """Get all plugin instances"""
        return self.plugins
